import type { ImageMetadata } from 'astro';
import type { Article } from './articles';
import { articleUrl } from './articles';
import type { NoteItem } from '../data/notes';

export interface FeedItem {
  source: 'withub' | 'note';
  title: string;
  url: string;
  date: Date;
  image: ImageMetadata | string | null;
  imageAlt: string;
  excerpt: string;
  category: string;
  kicker: string;
  isNew: boolean;
}

const NEW_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;
const buildTime = Date.now();
const isRecent = (d: Date) => buildTime - d.getTime() < NEW_WINDOW_MS;

export const articleToFeed = (a: Article): FeedItem => ({
  source: 'withub',
  title: a.data.title,
  url: articleUrl(a),
  date: a.data.publishedAt,
  image: a.data.image,
  imageAlt: a.data.imageAlt,
  excerpt: a.data.description,
  category: a.data.category,
  kicker: a.data.kicker,
  isNew: isRecent(a.data.publishedAt),
});

export const noteToFeed = (n: NoteItem): FeedItem => ({
  source: 'note',
  title: n.title,
  url: n.url,
  date: n.date,
  image: n.image,
  imageAlt: n.title,
  excerpt: n.excerpt || 'noteで公開中の最新AI・技術トレンド記事です。',
  category: 'note連載',
  kicker: '外部記事',
  isNew: isRecent(n.date),
});

/** 独自記事とnote記事を日付順に混合（同日なら独自記事を優先） */
export function mixFeed(articles: Article[], notes: NoteItem[]): FeedItem[] {
  return [...articles.map(articleToFeed), ...notes.map(noteToFeed)].sort((a, b) => {
    const da = a.date.toISOString().slice(0, 10);
    const db = b.date.toISOString().slice(0, 10);
    if (da !== db) return b.date.getTime() - a.date.getTime();
    if (a.source !== b.source) return a.source === 'withub' ? -1 : 1;
    return b.date.getTime() - a.date.getTime();
  });
}
