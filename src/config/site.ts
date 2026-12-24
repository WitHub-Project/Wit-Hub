/**
 * Wit-Hub サイト全体の設定（ここだけ書き換えれば全ページに反映されます）
 *
 * 公開前に必ず確認する項目には ★ を付けています。
 */

export const SITE = {
  /** ★ 本番URL（末尾スラッシュなし）。wrangler.jsonc の routes に設定した独自ドメインと一致させてください。
   *  canonical / OGP / sitemap / robots.txt / RSS / JSON-LD がすべてこの値から生成されます。 */
  url: 'https://withub.jp',

  name: 'Wit-Hub',
  /** サイト名の読み（検索エンジンにサイト名の別名として伝えます） */
  nameKana: 'ウィットハブ',
  tagline: '知恵とデータで、日常の判断を研ぎ澄ます。',
  title: 'Wit-Hub — 知恵とデータで、日常の判断を研ぎ澄ます。',
  description:
    'Wit-Hub（ウィットハブ）は、不動産投資の判定、認知症ケアの声かけ、ブロスタの戦績分析、人狼ゲーム、運転練習の無料Webツールと、その設計を解説する記事を公開しているサイトです。端末内完結のプライバシー設計と実データ分析を軸にしています。',
  lang: 'ja',
  locale: 'ja_JP',
  themeColor: '#0f4c63',
  /** 共有時の既定OGP画像（public/ 配下） */
  defaultOgImage: '/og-default.jpg',
  /** サイト開設日（JSON-LD・運営者情報で使用） */
  foundingDate: '2026-12-07',

  /** 運営者情報（/about/ と JSON-LD で使用） */
  operator: {
    /** 運営者名（ハンドルネーム可） */
    name: 'ふなめ',
    /** 記事の既定著者表記 */
    editorialName: 'Wit-Hub 編集部',
  },

  /** note 連携 */
  note: {
    url: 'https://note.com/funame',
    rss: 'https://note.com/funame/rss',
    handle: 'funame',
  },

  /** ★ お問い合わせフォームの送信先（Google Apps Script のウェブアプリ URL）
   *  送信内容は Google スプレッドシート「Wit-Hub お問い合わせ管理」に記録されます。
   *  設置手順は apps-script/contact-form/README.md を参照してください。
   *  例: 'https://script.google.com/macros/s/xxxxxxxx/exec'
   *  空のままだとフォームは「準備中」表示になり、送信ボタンは無効になります。 */
  contactFormEndpoint:
    'https://script.google.com/macros/s/AKfycbwhW6xZYQW321OyLf9C1d32zXPYVwQIzdk0I5Ts4LWzPnurrSius_1HOc4l9sHMqxgr/exec',

  /** ★ Google AdSense のパブリッシャーID（例: 'ca-pub-1234567890123456'）
   *  設定すると <head> に AdSense コードと所有権確認メタタグが出力され、ads.txt も自動生成されます。
   *  → 審査申請はこの状態でデプロイしてから行います。 */
  adsenseClientId: '',

  /** ★ 広告ユニットのスロットID（審査承認後に AdSense 管理画面で作成して貼り付け）
   *  adsenseClientId とスロットIDの両方が入った枠だけがHTMLに出力されます（空枠は出しません）。 */
  adSlots: {
    /** トップ：記事エリア上部ビルボード */
    homeBillboard: '',
    /** トップ：ピックアップ下のインフィード */
    homeInFeed: '',
    /** サイドバー上部 */
    sidebarTop: '',
    /** サイドバー下部（追従） */
    sidebarBottom: '',
    /** 記事：目次直下 */
    articleTop: '',
    /** 記事：本文中盤（2つ目のH2見出しの直前に自動挿入） */
    articleMid: '',
    /** 記事：本文末尾 */
    articleEnd: '',
  },

  /** アクセス解析（任意）：GA4 の測定ID（例: 'G-XXXXXXXXXX'）。空なら読み込みません。
   *  Cloudflare Web Analytics を使う場合はダッシュボードで有効化するだけでコード変更は不要です。 */
  gaMeasurementId: 'G-X2X6FT9XDT',

  /** 人気記事ランキング（サイドバー 01〜05）の並び順。記事ファイル名（拡張子なし）で指定。
   *  足りない分は新着順で補完されます。 */
  popularArticles: [
    'brawl-lab-data-pipeline',
    'why-local-first-tools',
    'landlord-simulation-model',
    'yorisoi-note-local-ai',
    'withub-site-launch',
  ],
} as const;

export type AdSlotKey = keyof typeof SITE.adSlots;

/** 広告が有効か（クライアントIDが設定済みか） */
export const adsEnabled = (): boolean => /^ca-pub-\d{10,20}$/.test(SITE.adsenseClientId);

/** 指定スロットの広告ユニットを出力してよいか */
export const adSlotId = (key: AdSlotKey): string | null => {
  if (!adsEnabled()) return null;
  const id = SITE.adSlots[key];
  return id && /^\d{6,}$/.test(id) ? id : null;
};

/** 相対パスを本番の絶対URLに変換 */
export const absoluteUrl = (path: string): string => new URL(path, SITE.url + '/').toString();
