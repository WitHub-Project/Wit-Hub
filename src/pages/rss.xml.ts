import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { SITE } from '../config/site';
import { getArticles, articleUrl } from '../lib/articles';

/** Wit-Hub 独自記事のRSSフィード */
export const GET: APIRoute = async () => {
  const articles = await getArticles();
  return rss({
    title: `${SITE.name} 記事フィード`,
    description: SITE.description,
    site: SITE.url,
    items: articles.map((a) => ({
      title: a.data.title,
      description: a.data.description,
      link: articleUrl(a),
      pubDate: a.data.publishedAt,
      categories: [a.data.category],
    })),
    customData: '<language>ja</language>',
    trailingSlash: true,
  });
};
