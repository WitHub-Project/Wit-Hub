import type { APIRoute } from 'astro';
import { SITE, adsEnabled } from '../config/site';

/**
 * ads.txt（設計書 6.5）
 * site.ts の adsenseClientId（ca-pub-...）を設定すると、自動で正式な行が出力されます。
 * 未設定の間はコメント行のテンプレートのみを出力します。
 */
export const GET: APIRoute = () => {
  const pub = SITE.adsenseClientId.replace(/^ca-/, '');
  const body = adsEnabled()
    ? `google.com, ${pub}, DIRECT, f08c47fec0942fa0\n`
    : '# google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0\n# ↑ src/config/site.ts の adsenseClientId を設定すると自動で有効になります。\n';
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
