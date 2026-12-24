import type { APIRoute } from 'astro';
import { SITE, absoluteUrl } from '../config/site';
import { PRODUCTS } from '../data/products';
import { getArticles, articleUrl } from '../lib/articles';

/**
 * llms.txt（https://llmstxt.org/ の書式）
 * ChatGPT・Claude・Perplexity などの AI がサイトの概要と主要ページを把握しやすいよう、
 * プロダクトと記事の一覧を Markdown で返します。記事・プロダクトのデータから自動生成されるため手で更新する必要はありません。
 */
export const GET: APIRoute = async () => {
  const articles = await getArticles();
  const lines = [
    `# ${SITE.name}`,
    '',
    `> ${SITE.description}`,
    '',
    `キャッチコピーは「${SITE.tagline}」。ツールはすべて無料です。「端末内完結」と書いたツールは、計算やAIの処理を利用者の端末の中で行います。各ツールのページに、向いている人・できないこと・データの扱い・免責事項をまとめています。`,
    '',
    '## プロダクト',
    '',
    ...PRODUCTS.map(
      (p) =>
        `- [${p.name}](${absoluteUrl(`/products/${p.id}/`)}): ${p.summary}（${p.status}${p.localOnly ? '・端末内完結' : ''}。ツール本体: ${p.url}）`,
    ),
    '',
    '## 記事',
    '',
    ...articles.map((a) => `- [${a.data.title}](${absoluteUrl(articleUrl(a))}): ${a.data.description}`),
    '',
    '## サイト情報',
    '',
    `- [Wit-Hubについて](${absoluteUrl('/about/')}): サイトの目的と運営方針`,
    `- [お問い合わせ](${absoluteUrl('/contact/')})`,
    `- [プライバシーポリシー](${absoluteUrl('/privacy/')})`,
    `- [免責事項](${absoluteUrl('/disclaimer/')})`,
    '',
    '## Optional',
    '',
    `- [記事一覧](${absoluteUrl('/articles/')})`,
    `- [RSSフィード](${absoluteUrl('/rss.xml')})`,
    `- [note（開発の背景や日々の記録）](${SITE.note.url})`,
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
