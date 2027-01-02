/**
 * トップ（/）と記事一覧（/articles/）の note 欄を、表示のたびに最新の記事へ差し替える Worker です。
 * ほかのページとファイルは、これまでどおり静的アセットとして直接配信されます（wrangler.jsonc の run_worker_first）。
 *
 * - note の RSS を読むのはこの Worker です。訪れた人の情報は note に送りません。
 * - 読んだ結果は Cloudflare のキャッシュに置き、1時間は読み直しません。
 *   1時間を過ぎて最初に開かれたときに読み直します。待つのは最大2秒で、間に合わなければ前の一覧を表示します。
 * - note から読めないときは、前に読めた一覧、それもなければビルド時の一覧を表示します。
 */
import { SITE } from './config/site';
import { applyLiveNotes } from './lib/live-notes';
import { parseNoteRss, type RssNote } from './lib/note-rss';

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
}
interface Context {
  waitUntil(promise: Promise<unknown>): void;
}
/** キャッシュに置く内容。時刻はミリ秒 */
interface Entry {
  notes: RssNote[] | null;
  /** この時刻までは note に読みに行かない */
  nextCheck: number;
}

const MINUTE = 60_000;
const FRESH_MS = 60 * MINUTE;
/** 読めなかったとき、次に試すまでの間隔 */
const RETRY_MS = MINUTE;
const FETCH_TIMEOUT_MS = 8_000;
const MAX_WAIT_MS = 2_000;
const CACHE_KEY = `${SITE.url}/_cache/note-rss-v1`;

const edgeCache = (): Cache => (caches as unknown as { default: Cache }).default;

async function readEntry(): Promise<Entry | null> {
  const res = await edgeCache().match(CACHE_KEY);
  if (!res) return null;
  const entry = (await res.json()) as Entry;
  return { ...entry, notes: entry.notes?.map((n) => ({ ...n, date: new Date(n.date) })) ?? null };
}

const writeEntry = (entry: Entry): Promise<void> =>
  edgeCache().put(
    CACHE_KEY,
    new Response(JSON.stringify(entry), {
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=604800' },
    }),
  );

/** note を読み直してキャッシュを更新する。読めなければ前の一覧を返す */
async function refresh(old: RssNote[] | null): Promise<RssNote[] | null> {
  const now = Date.now();
  try {
    const res = await fetch(SITE.note.rss, {
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: { 'User-Agent': 'Wit-Hub site (+RSS)' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const notes = parseNoteRss(await res.text());
    await writeEntry({ notes, nextCheck: now + FRESH_MS });
    return notes;
  } catch (err) {
    console.warn(`[notes] note の RSS を取得できませんでした: ${(err as Error)?.message ?? err}`);
    await writeEntry({ notes: old, nextCheck: now + RETRY_MS });
    return old;
  }
}

async function getLiveNotes(ctx: Context): Promise<RssNote[] | null> {
  const entry = await readEntry();
  if (entry && Date.now() < entry.nextCheck) return entry.notes;
  const old = entry?.notes ?? null;
  const refreshed = refresh(old).catch(() => old);
  ctx.waitUntil(refreshed);
  return Promise.race([refreshed, new Promise<typeof old>((resolve) => setTimeout(() => resolve(old), MAX_WAIT_MS))]);
}

async function etagOf(body: string): Promise<string> {
  const hash = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(body));
  return `W/"${[...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('')}"`;
}

export default {
  async fetch(request: Request, env: Env, ctx: Context): Promise<Response> {
    if (request.method !== 'GET') return env.ASSETS.fetch(request);

    // 静的ファイルの ETag で「変更なし」と返すと、note 欄が古いままになるため、条件付きの指定は外して読む
    const plain = new Request(request);
    for (const name of ['If-None-Match', 'If-Modified-Since', 'Range']) plain.headers.delete(name);
    const [asset, notes] = await Promise.all([env.ASSETS.fetch(plain), getLiveNotes(ctx).catch(() => null)]);
    if (asset.status !== 200 || !asset.headers.get('Content-Type')?.startsWith('text/html')) return asset;

    const page = await asset.text();
    let html = page;
    try {
      html = applyLiveNotes(page, notes, Date.now());
    } catch (err) {
      console.error(`[notes] note 欄を差し替えられませんでした: ${(err as Error)?.message ?? err}`);
    }

    // 内容から ETag を作り直し、前回と同じなら本文を送らない
    const etag = await etagOf(html);
    const headers = new Headers(asset.headers);
    for (const name of ['Content-Length', 'Last-Modified']) headers.delete(name);
    headers.set('ETag', etag);
    if (request.headers.get('If-None-Match')?.includes(etag)) return new Response(null, { status: 304, headers });
    return new Response(html, { headers });
  },
};
