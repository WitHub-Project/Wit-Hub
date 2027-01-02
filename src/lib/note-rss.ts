/**
 * note の RSS を記事の一覧に変換します。
 * ビルド（src/data/notes.ts）と、公開中のサイトで note 欄を新しくする Worker（src/worker.ts）の両方から使うため、
 * Astro や画像に依存しない処理だけを置いています。
 * Worker は1回の表示に使える計算時間が短いため、XML のライブラリは使わず、必要な項目だけを取り出します。
 */

export interface RssNote {
  title: string;
  url: string;
  date: Date;
  /** note の CDN の画像URL */
  image: string | null;
  excerpt: string;
}

const MAX_ITEMS = 20;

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

const decodeXml = (text: string): string =>
  text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_all, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&#x([\da-f]+);/gi, (_all, code: string) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&amp;/g, '&');

/** 記事1件分の XML から1項目を読む（CDATA はそのまま、ほかは文字参照を戻す） */
const field = (item: string, tag: string): string => {
  const start = item.indexOf(`<${tag}>`);
  const end = item.indexOf(`</${tag}>`, start);
  if (start < 0 || end < 0) return '';
  const value = item.slice(start + tag.length + 2, end).trim();
  return value.startsWith('<![CDATA[') && value.endsWith(']]>') ? value.slice(9, -3) : decodeXml(value);
};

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

/** RSS の XML から記事を新しい順に取り出します。1件もなければ例外を投げます。 */
export function parseNoteRss(xml: string): RssNote[] {
  const notes: RssNote[] = xml
    .split('<item>')
    .slice(1)
    .map((item) => {
      const thumb = field(item, 'media:thumbnail');
      return {
        title: stripHtml(field(item, 'title')),
        url: field(item, 'link') || field(item, 'guid'),
        date: new Date(field(item, 'pubDate')),
        image: thumb.startsWith('https://') ? resizeNoteImage(thumb) : null,
        excerpt: truncate(stripHtml(field(item, 'description')), 90),
      };
    })
    .filter((n) => n.title && n.url.startsWith('https://note.com/') && !Number.isNaN(n.date.getTime()))
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, MAX_ITEMS);
  if (notes.length === 0) throw new Error('RSS has no items');
  return notes;
}
