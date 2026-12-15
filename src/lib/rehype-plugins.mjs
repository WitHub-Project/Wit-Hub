/**
 * Markdown 記事向けの rehype プラグイン
 * - rehypeInArticleAd: 本文の2つ目の H2 見出しの直前に記事内広告（AdSense）を挿入
 *   （adsenseClientId と adSlots.articleMid が設定されているときだけ。未設定なら何もしない）
 * - rehypeExternalLinks: 外部リンクを新しいタブで開き、rel="noopener noreferrer" を付与
 */

/** @param {{ clientId?: string; slot?: string }} options */
export function rehypeInArticleAd(options = {}) {
  const { clientId, slot } = options;
  const enabled = /^ca-pub-\d{10,20}$/.test(clientId ?? '') && /^\d{6,}$/.test(slot ?? '');
  return (tree) => {
    if (!enabled) return;
    const h2Indexes = [];
    tree.children.forEach((node, i) => {
      if (node.type === 'element' && node.tagName === 'h2') h2Indexes.push(i);
    });
    if (h2Indexes.length < 2) return;
    const ad = {
      type: 'element',
      tagName: 'aside',
      properties: { className: ['ad-unit', 'ad-unit--in-article'], ariaLabel: 'スポンサーリンク' },
      children: [
        { type: 'element', tagName: 'span', properties: { className: ['ad-unit__label'] }, children: [{ type: 'text', value: 'スポンサーリンク' }] },
        {
          type: 'element',
          tagName: 'ins',
          properties: {
            className: ['adsbygoogle'],
            style: 'display:block;text-align:center;min-height:100px',
            dataAdLayout: 'in-article',
            dataAdFormat: 'fluid',
            dataAdClient: clientId,
            dataAdSlot: slot,
          },
          children: [],
        },
      ],
    };
    tree.children.splice(h2Indexes[1], 0, ad);
  };
}

/** @param {{ siteUrl: string }} options */
export function rehypeExternalLinks(options) {
  const siteHost = new URL(options.siteUrl).host;
  const visit = (node) => {
    if (node.type === 'element' && node.tagName === 'a' && typeof node.properties?.href === 'string') {
      const href = node.properties.href;
      if (/^https?:\/\//.test(href) && new URL(href).host !== siteHost) {
        node.properties.target = '_blank';
        node.properties.rel = ['noopener', 'noreferrer'];
      }
    }
    if (node.children) node.children.forEach(visit);
  };
  return (tree) => visit(tree);
}
