// @ts-check
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { unified } from '@astrojs/markdown-remark';
import { SITE } from './src/config/site.ts';
import { PRODUCT_UPDATED, productUpdatedAt } from './src/data/product-dates.ts';
import { hasLiveNoteMarks } from './src/lib/live-notes.ts';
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
/** @param {Date[]} dates */
const latest = (dates) => [...dates].sort((a, b) => b.getTime() - a.getTime())[0];
const latestArticle = latest([...lastmods.values()]);
// プロダクトのページは src/data/product-dates.ts の更新日を使います
/** @type {Map<string, Date>} */
const productLastmods = new Map(
  /** @type {import('./src/data/product-dates.ts').ProductId[]} */ (Object.keys(PRODUCT_UPDATED)).map((id) => [id, productUpdatedAt(id)]),
);
const latestProduct = latest([...productLastmods.values()]);

/** note 欄の差し替え（src/worker.ts）に必要な目印が消えたまま公開すると、気づかないうちに更新が止まるため、ビルドで確かめます */
const liveNotesCheck = {
  name: 'live-notes-check',
  hooks: {
    /** @param {{ dir: URL }} options */
    'astro:build:done': ({ dir }) => {
      for (const page of ['index.html', 'articles/index.html']) {
        if (!hasLiveNoteMarks(readFileSync(new URL(page, dir), 'utf8'))) {
          throw new Error(`[live-notes] ${page} に note 欄を差し替えるための目印がありません（src/lib/live-notes.ts）`);
        }
      }
    },
  },
};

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
    liveNotesCheck,
    sitemap({
      filter: (page) => !/\/404\/?$/.test(page),
      // 記事とプロダクトのページはそれぞれの更新日、一覧とトップは載せているものの最新の日付を lastmod にします
      serialize(item) {
        const { pathname } = new URL(item.url);
        const [, section, id] = pathname.match(/^\/(articles|products)\/([^/]+)\/$/) ?? [];
        const date = id
          ? (section === 'articles' ? lastmods : productLastmods).get(id)
          : { '/': latest([latestArticle, latestProduct].filter(Boolean)), '/articles/': latestArticle, '/products/': latestProduct }[pathname];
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
