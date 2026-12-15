// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { unified } from '@astrojs/markdown-remark';
import { SITE } from './src/config/site.ts';
import { rehypeExternalLinks, rehypeInArticleAd } from './src/lib/rehype-plugins.mjs';

// 本番URLは src/config/site.ts の SITE.url で一元管理しています。
export default defineConfig({
  site: SITE.url,
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  integrations: [
    sitemap({
      filter: (page) => !/\/404\/?$/.test(page),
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
