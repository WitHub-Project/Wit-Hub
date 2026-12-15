// @ts-check
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { unified } from '@astrojs/markdown-remark';
import { SITE } from './src/config/site.ts';
import { rehypeExternalLinks, rehypeInArticleAd } from './src/lib/rehype-plugins.mjs';

/**
 * サイトマップの <lastmod> 用に、記事の更新日（updatedAt ?? publishedAt）を Front Matter から読み取ります。
 * ビルド日時は使いません（毎日の自動リビルドで全URLの更新日が変わってしまい、Google が lastmod を信用しなくなるため）。
 */
function articleLastmods() {
  const dir = fileURLToPath(new URL('./src/content/articles/', import.meta.url));
  /** @type {Map<string, Date>} */
  const map = new Map();
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.md'))) {
    const fm = readFileSync(path.join(dir, file), 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
    if (/^draft:\s*true\s*$/m.test(fm)) continue;
    const pick = (key) => fm.match(new RegExp(`^${key}:\\s*['"]?([0-9T:.+\\-Z]+)['"]?\\s*$`, 'm'))?.[1];
    const raw = pick('updatedAt') ?? pick('publishedAt');
    const date = raw ? new Date(raw) : null;
    if (date && !Number.isNaN(date.getTime())) map.set(file.replace(/\.md$/, ''), date);
  }
  return map;
}
const lastmods = articleLastmods();
const latestArticle = [...lastmods.values()].sort((a, b) => b.getTime() - a.getTime())[0];

// 本番URLは src/config/site.ts の SITE.url で一元管理しています。
export default defineConfig({
  site: SITE.url,
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  // サイト内リンクのHTMLを、画面に入った時点で低優先度で先読みします（スマホでも効くよう viewport）。
  // Chrome / Edge ではさらに BaseLayout の Speculation Rules で、ホバー・タップ直前にページ全体を事前描画します。
  // 通信量を抑える設定（データセーバー・2G）の端末では Astro が自動で先読みを止めます。
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'viewport',
  },
  integrations: [
    sitemap({
      filter: (page) => !/\/404\/?$/.test(page),
      // 記事ページは記事の更新日、トップと記事一覧は最新記事の日付を lastmod にします
      serialize(item) {
        const { pathname } = new URL(item.url);
        const slug = pathname.match(/^\/articles\/([^/]+)\/$/)?.[1];
        const date = slug ? lastmods.get(slug) : pathname === '/' || pathname === '/articles/' ? latestArticle : undefined;
        if (date) item.lastmod = date.toISOString();
        return item;
      },
    }),
  ],
  markdown: {
    processor: unified({
      rehypePlugins: [
        [rehypeInArticleAd, { clientId: SITE.adsenseClientId, slot: SITE.adSlots.articleMid }],
        [rehypeExternalLinks, { siteUrl: SITE.url }],
      ],
    }),
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
