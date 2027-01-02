import type { ImageMetadata } from 'astro';
import type { Article } from './articles';
import { articleUrl } from './articles';
import type { NoteItem } from '../data/notes';
import { NOTE_DEFAULT_EXCERPT, compareFeed, newUntil } from './live-notes';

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

const buildTime = Date.now();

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
  isNew: buildTime < newUntil({ source: 'withub', date: a.data.publishedAt }),
});

export const noteToFeed = (n: NoteItem): FeedItem => ({
  source: 'note',
  title: n.title,
  url: n.url,
  date: n.date,
  image: n.image,
  imageAlt: n.title,
  excerpt: n.excerpt || NOTE_DEFAULT_EXCERPT,
  category: 'note連載',
  kicker: '外部記事',
  isNew: buildTime < newUntil({ source: 'note', date: n.date }),
});

/** 独自記事とnote記事を日付順に混合（同日なら独自記事を優先） */
export const mixFeed = (articles: Article[], notes: NoteItem[]): FeedItem[] =>
  [...articles.map(articleToFeed), ...notes.map(noteToFeed)].sort(compareFeed);
