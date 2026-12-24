/**
 * プロダクト詳細ページの内容を最後に直した日（日本時間）。
 * products.ts の説明を直したら、ここの日付も直してください。詳細ページの「更新」と sitemap の lastmod に使います。
 * astro.config.mjs からも読み込むため、画像を import する products.ts とは分けています。
 */
export const PRODUCT_UPDATED = {
  'brawl-lab': '2026-12-24',
  'wit-landlord': '2026-12-24',
  'yorisoi-note': '2026-12-24',
  'village-log': '2026-12-24',
  'driving-simulator': '2026-12-24',
} as const;

export type ProductId = keyof typeof PRODUCT_UPDATED;

export const productUpdatedAt = (id: ProductId): Date => new Date(`${PRODUCT_UPDATED[id]}T00:00:00+09:00`);
