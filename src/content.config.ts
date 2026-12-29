import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Wit-Hub 独自記事（src/content/articles/*.md）
 * ファイル名（拡張子なし）がそのまま URL のスラッグになります：/articles/<ファイル名>/
 */
const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: ({ image }) =>
    z.object({
      /** 記事タイトル（h1。seoTitle が未指定なら <title> にも使用） */
      title: z.string(),
      /** 検索結果・ブラウザタブ用の短いタイトル（任意）。記事タイトルが長いと検索結果で途中までしか表示されないため、
       *  32字前後に収めたいときに指定します。未指定なら title を使います。h1 は常に title です。 */
      seoTitle: z.string().optional(),
      /** 検索結果・OGP・一覧に表示する要約（80〜120字目安） */
      description: z.string(),
      /** タイトル上の小見出し（例：データ分析の裏側） */
      kicker: z.string(),
      category: z.enum(['設計・開発ログ', '技術解説', 'トピックス', 'リリースノート']),
      publishedAt: z.coerce.date(),
      updatedAt: z.coerce.date().optional(),
      author: z.string().default('Wit-Hub 編集部'),
      /** 見出し画像（1.91:1 推奨） */
      image: image(),
      imageAlt: z.string(),
      /** 関連プロダクト（記事末尾に導線を表示） */
      relatedProduct: z.enum(['brawl-lab', 'wit-landlord', 'yorisoi-note', 'village-log', 'driving-simulator']).optional(),
      /** トップのピックアップ記事に掲載する */
      pickup: z.boolean().default(false),
      /** true にするとビルド対象外（下書き） */
      draft: z.boolean().default(false),
    }),
});

export const collections = { articles };
