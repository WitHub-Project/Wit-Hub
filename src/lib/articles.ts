import { getCollection, type CollectionEntry } from 'astro:content';
import { SITE } from '../config/site';

export type Article = CollectionEntry<'articles'>;

/** 公開済み記事（新しい順）。下書きは本番ビルドから除外します。 */
export async function getArticles(): Promise<Article[]> {
  const all = await getCollection('articles', ({ data }) => (import.meta.env.PROD ? !data.draft : true));
  return all.sort((a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime());
}

/** 読了目安（日本語はおよそ1分500字で換算） */
export function readingMinutes(article: Article): number {
  const text = (article.body ?? '').replace(/[#>*`\-\[\]()!|]/g, '').replace(/\s+/g, '');
  return Math.max(1, Math.round(text.length / 500));
}

/** 人気記事ランキング（site.ts の popularArticles 順、不足分は新着で補完） */
export function rankArticles(articles: Article[], limit = 5): Article[] {
  const byId = new Map(articles.map((a) => [a.id, a]));
  const ranked: Article[] = [];
  for (const id of SITE.popularArticles) {
    const a = byId.get(id);
    if (a && !ranked.includes(a)) ranked.push(a);
  }
  for (const a of articles) {
    if (ranked.length >= limit) break;
    if (!ranked.includes(a)) ranked.push(a);
  }
  return ranked.slice(0, limit);
}

export const articleUrl = (a: Article): string => `/articles/${a.id}/`;
