/**
 * 公開中のページの note 欄を、最新の記事に差し替えます（src/worker.ts から使います）。
 *
 * ビルド時のHTMLには、そのときの note 記事に加えて、note 記事1件分のひな型（<template data-note-template>）を
 * 入れておきます。見た目は FeedRow.astro・PickupCard.astro の1か所だけで決まり、ここではひな型の文字を置き換えるだけです。
 * ひな型は差し替えのときに取り除くので、訪れた人には届きません。
 *
 * Worker にも読み込まれるため、Astro や画像に依存しない処理だけを置いてください。
 */
import type { FeedItem } from './feed';
import type { RssNote } from './note-rss';
import { formatDate, isoDate } from './format';

/** 混合リストごとの件数：notes は混ぜる note 記事の数、limit は独自記事と合わせて表示する数 */
export const LIVE_FEEDS = {
  home: { notes: 10, limit: 14 },
  articles: { notes: 20, limit: Infinity },
} as const;
export type LiveFeed = keyof typeof LIVE_FEEDS;

export const NOTE_DEFAULT_EXCERPT = 'noteで公開中の最新AI・技術トレンド記事です。';

const HOUR_MS = 60 * 60 * 1000;
/** 公開から NEW を付けておく長さ。note は1日に数本出るため、短くしています */
const NEW_WINDOW_MS = { withub: 7 * 24 * HOUR_MS, note: 24 * HOUR_MS } as const;
/** NEW を外す時刻（ミリ秒） */
export const newUntil = ({ source, date }: Pick<FeedItem, 'source' | 'date'>): number =>
  date.getTime() + NEW_WINDOW_MS[source];

/** 混合リストの並び順：日付の新しい順（同日なら独自記事を優先） */
export function compareFeed(a: Pick<FeedItem, 'source' | 'date'>, b: Pick<FeedItem, 'source' | 'date'>): number {
  const da = a.date.toISOString().slice(0, 10);
  const db = b.date.toISOString().slice(0, 10);
  if (da !== db) return b.date.getTime() - a.date.getTime();
  if (a.source !== b.source) return a.source === 'withub' ? -1 : 1;
  return b.date.getTime() - a.date.getTime();
}

// ひな型に入れる目印。fillTemplate で実際の値に置き換えます
const MARK = {
  title: '__NOTE_TITLE__',
  url: 'https://note.com/__NOTE_URL__',
  image: 'https://note.com/__NOTE_IMAGE__',
  excerpt: '__NOTE_EXCERPT__',
  date: new Date('2000-01-01T00:00:00+09:00'),
};
const markItem: FeedItem = {
  source: 'note',
  ...MARK,
  imageAlt: MARK.title,
  category: 'note連載',
  kicker: '外部記事',
  isNew: true,
};
/** ひな型の元になる記事（画像あり・画像なし） */
export const NOTE_TEMPLATES = [
  { key: 'image', item: markItem },
  { key: 'plain', item: { ...markItem, image: null } },
] as const;

const escapeHtml = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function fillTemplate(template: string, note: RssNote): string {
  return template
    .replaceAll(MARK.url, () => escapeHtml(note.url))
    .replaceAll(MARK.image, () => escapeHtml(note.image ?? ''))
    .replaceAll(isoDate(MARK.date), isoDate(note.date))
    .replaceAll(formatDate(MARK.date), formatDate(note.date))
    .replaceAll(String(newUntil(markItem)), String(newUntil({ source: 'note', date: note.date })))
    .replaceAll(MARK.excerpt, () => escapeHtml(note.excerpt || NOTE_DEFAULT_EXCERPT))
    .replaceAll(MARK.title, () => escapeHtml(note.title));
}

/**
 * open で始まり close で終わる部分を、replace の結果に置き換えます。
 * ページ全体を正規表現で調べると、Worker の短い計算時間を使いすぎるため、文字列の検索だけで探します。
 */
function replaceBlocks(text: string, open: string, close: string, replace: (block: string) => string): string {
  let out = '';
  let pos = 0;
  for (;;) {
    const start = text.indexOf(open, pos);
    const end = start < 0 ? -1 : text.indexOf(close, start);
    if (end < 0) return out + text.slice(pos);
    out += text.slice(pos, start) + replace(text.slice(start, end + close.length));
    pos = end + close.length;
  }
}
/** 最初の属性の値（ひな型の種類・リストの種類・件数の種類） */
const firstValue = (block: string): string => block.split('"', 2)[1];
const innerStart = (block: string): number => block.indexOf('>') + 1;

/** ひな型をHTMLから取り除いて、種類ごとに返す */
function takeTemplates(source: string): { html: string; templates: Map<string, string> } {
  const templates = new Map<string, string>();
  const html = replaceBlocks(source, '<template data-note-template="', '</template>', (block) => {
    templates.set(firstValue(block), block.slice(innerStart(block), -'</template>'.length));
    return '';
  });
  return { html, templates };
}

/** 期限を過ぎた NEW の印を外す（期限は FeedRow.astro が印に書いています） */
const dropOldBadges = (html: string, now: number): string =>
  replaceBlocks(html, '<span data-new-until="', '</span>', (badge) => (now < Number(firstValue(badge)) ? badge : ''));

const rowDate = (html: string): Date => new Date(html.match(/<time datetime="([^"]+)"/)?.[1] ?? 0);

/**
 * ビルド済みのHTMLの note 欄を notes の内容に差し替えて返します。
 * notes が null（note から取得できなかった）のときは、ビルド時の note 記事をそのまま残します。
 * NEW の印は、どちらのときも now の時点で期限を過ぎたものを外します。
 */
export function applyLiveNotes(source: string, notes: RssNote[] | null, now: number): string {
  // 差し替える範囲（最初の目印から混合リストの終わりまで）だけを扱い、前後はそのまま返す
  const marks = ['<template data-note-template="', 'data-feed-count="'].map((mark) => source.indexOf(mark));
  const start = Math.min(...marks);
  const end = source.indexOf('</ul>', source.indexOf('<ul data-live-feed="')) + '</ul>'.length;
  if (start < 0 || end < start) throw new Error('note marks are missing');
  return source.slice(0, start) + dropOldBadges(applyToSection(source.slice(start, end), notes), now) + source.slice(end);
}

function applyToSection(source: string, notes: RssNote[] | null): string {
  const { html, templates } = takeTemplates(source);
  if (!notes) return html;

  const render = (kind: 'row' | 'pickup', note: RssNote): string => {
    const template = templates.get(`${kind}-${note.image ? 'image' : 'plain'}`);
    if (template === undefined) throw new Error(`note template "${kind}" is missing`);
    return fillTemplate(template, note);
  };

  // ピックアップ：note の枠を、最新の記事で前から順に埋める
  let pickup = 0;
  const withPickups = replaceBlocks(html, '<article data-pickup="note"', '</article>', (current) => {
    const note = notes[pickup++];
    return note ? render('pickup', note) : current;
  });

  // 混合リスト：独自記事はそのまま使い、note 記事を入れ直して並べ替える
  const counts: Record<string, number> = {};
  const withFeed = replaceBlocks(withPickups, '<ul data-live-feed="', '</ul>', (list) => {
    const { notes: max, limit } = LIVE_FEEDS[firstValue(list) as LiveFeed];
    const rows = notes.slice(0, max).map((note) => ({ source: 'note' as FeedItem['source'], date: note.date, html: render('row', note) }));
    replaceBlocks(list, '<li data-source="withub"', '</li>', (row) => {
      rows.push({ source: 'withub', date: rowDate(row), html: row });
      return '';
    });
    const shown = rows.sort(compareFeed).slice(0, limit);
    counts.all = shown.length;
    counts.note = shown.filter((r) => r.source === 'note').length;
    counts.withub = counts.all - counts.note;
    return list.slice(0, innerStart(list)) + shown.map((r) => r.html).join('') + '</ul>';
  });
  return replaceBlocks(withFeed, 'data-feed-count="', '件', (count) => count.replace(/\d+件$/, `${counts[firstValue(count)]}件`));
}

/** ビルドしたHTMLに、差し替えに必要な目印がそろっているか（astro.config.mjs がビルドの最後に確かめます） */
export function hasLiveNoteMarks(source: string): boolean {
  const { html, templates } = takeTemplates(source);
  const kinds = html.includes('<article data-pickup=') ? ['row', 'pickup'] : ['row'];
  return (
    html.includes('<ul data-live-feed="') &&
    html.includes('<li data-source="note"') &&
    (kinds.length === 1 || html.includes('<article data-pickup="note"')) &&
    kinds.every((kind) => NOTE_TEMPLATES.every(({ key }) => templates.has(`${kind}-${key}`)))
  );
}
