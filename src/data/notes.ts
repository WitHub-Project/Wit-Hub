/**
 * note（外部メディア）の記事一覧をビルド時に RSS から取得します。
 *
 * - 取得はビルド時に1回だけ（静的HTMLに焼き込み）。ブラウザからnoteへの通信は発生しません。
 * - 取得に失敗した場合（オフライン・タイムアウト・形式変更）は、下の FALLBACK_NOTES を使ってビルドを継続します。
 * - note 記事は本文を転載せず「タイトル・日付・サムネイル・冒頭の要約」のカード紹介＋外部リンクに留め、重複コンテンツを避けます。
 */
import type { ImageMetadata } from 'astro';
import { XMLParser } from 'fast-xml-parser';
import { SITE } from '../config/site';
import note1 from '../assets/images/notes/note1.jpg';
import note2 from '../assets/images/notes/note2.jpg';
import note3 from '../assets/images/notes/note3.jpg';
import note4 from '../assets/images/notes/note4.jpg';
import note5 from '../assets/images/notes/note5.jpg';
import note6 from '../assets/images/notes/note6.jpg';

export interface NoteItem {
  title: string;
  url: string;
  date: Date;
  /** ローカル画像（フォールバック時）またはnoteのCDN画像URL */
  image: ImageMetadata | string | null;
  excerpt: string;
}

const FALLBACK_NOTES: NoteItem[] = [
  {
    title: '音も動画も、24時間思考も。OpenAI「GPT-6.3 Astra」の大逆襲が面白すぎる',
    url: 'https://note.com/minomako39/n/n82c4487272a3',
    date: new Date('2026-12-13T12:00:00+09:00'),
    image: note1,
    excerpt: '',
  },
  {
    title: 'もうBANに怯えない。Google「Gemini 4」外部エージェント7種の公式対応が熱すぎる',
    url: 'https://note.com/minomako39/n/n7605451f09e9',
    date: new Date('2026-12-13T09:00:00+09:00'),
    image: note2,
    excerpt: '',
  },
  {
    title: '画像・動画・音楽を8つ混ぜる。世界1位の動画AI「FLUX 3.1 Video」が面白すぎる',
    url: 'https://note.com/minomako39/n/nfd0f2c3e189c',
    date: new Date('2026-12-12T12:00:00+09:00'),
    image: note3,
    excerpt: '',
  },
  {
    title: '聞きながら笑う122B。日本発の音声AI「Haru-122B」が面白すぎる',
    url: 'https://note.com/minomako39/n/n12bf82626b88',
    date: new Date('2026-12-11T12:00:00+09:00'),
    image: note4,
    excerpt: '',
  },
  {
    title: '重み2.6GBなのに15B超え。2周考える小型AI「Nanbeige4.3-3B」が面白すぎる',
    url: 'https://note.com/minomako39/n/n806b96871368',
    date: new Date('2026-12-11T09:00:00+09:00'),
    image: note5,
    excerpt: '',
  },
  {
    title: 'AIがAIの「重み」を学ぶ時代へ。5万モデルを飲み込んだ基盤モデル「Theta」がヤバすぎる',
    url: 'https://note.com/minomako39/n/n6cfbdeb60d69',
    date: new Date('2026-12-10T12:00:00+09:00'),
    image: note6,
    excerpt: '',
  },
];

const MAX_ITEMS = 20;
const FETCH_TIMEOUT_MS = 10_000;

const stripHtml = (html: string): string =>
  html
    .replace(/<a [^>]*>続きをみる<\/a>/g, '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

const truncate = (text: string, max: number): string =>
  text.length > max ? text.slice(0, max).trimEnd() + '…' : text;

/** noteのCDN画像はクエリでリサイズできるため、一覧用に軽量サイズを指定する */
const resizeNoteImage = (src: string, width = 640): string => {
  try {
    const u = new URL(src);
    if (u.hostname.endsWith('st-note.com')) u.searchParams.set('width', String(width));
    return u.toString();
  } catch {
    return src;
  }
};

async function fetchNotes(): Promise<NoteItem[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(SITE.note.rss, {
      signal: controller.signal,
      headers: { 'User-Agent': 'Wit-Hub static site builder (+RSS)' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const xml = await res.text();
    const parser = new XMLParser({ ignoreAttributes: true, parseTagValue: false });
    const doc = parser.parse(xml);
    const raw = doc?.rss?.channel?.item;
    const items: any[] = Array.isArray(raw) ? raw : raw ? [raw] : [];
    const notes: NoteItem[] = items
      .map((it) => {
        const url = String(it.link ?? it.guid ?? '').trim();
        const title = stripHtml(String(it.title ?? ''));
        const date = new Date(String(it.pubDate ?? ''));
        const thumb = it['media:thumbnail'];
        const image = typeof thumb === 'string' && thumb.startsWith('https://') ? resizeNoteImage(thumb) : null;
        const excerpt = truncate(stripHtml(String(it.description ?? '')), 90);
        return { title, url, date, image, excerpt };
      })
      .filter((n) => n.title && n.url.startsWith('https://note.com/') && !Number.isNaN(n.date.getTime()))
      .sort((a, b) => b.date.getTime() - a.date.getTime())
      .slice(0, MAX_ITEMS);
    if (notes.length === 0) throw new Error('RSS has no items');
    return notes;
  } finally {
    clearTimeout(timer);
  }
}

let cache: Promise<NoteItem[]> | null = null;

/** note記事（新しい順）。ビルド中は1回だけ取得してキャッシュします。 */
export function getNotes(): Promise<NoteItem[]> {
  if (!cache) {
    cache = fetchNotes().catch((err) => {
      console.warn(`[notes] RSSの取得に失敗したため同梱のフォールバックを使用します: ${err?.message ?? err}`);
      return FALLBACK_NOTES;
    });
  }
  return cache;
}
