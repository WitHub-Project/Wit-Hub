# Wit-Hub

「知恵とデータで、日常の判断を研ぎ澄ます。」— Wit-Hub 公式サイト（プロダクトハブ＆メディア）のソースです。

- **Astro（静的サイト生成）+ Tailwind CSS v4 + Markdown 記事**
- 全ページを HTML として事前生成し、Cloudflare Workers（静的アセット）で配信します。note 欄だけは、表示のときに最新の記事へ差し替えます
- SEO（canonical / OGP / 構造化データ / sitemap / robots.txt / RSS）と Google AdSense 審査に必要なページ・設定を組み込み済みです

---

## 1. 開発

```bash
npm install
npm run dev       # http://localhost:4321 で開発サーバー
npm run build     # dist/ に本番ビルド
npm run preview   # ビルド結果をローカルで確認
npm run check     # 型・テンプレートのチェック
npm run deploy    # ビルドして Cloudflare Workers に手動デプロイ（通常は Git 連携で自動）
```

Node.js **22.23.4 以上**が必要です（`.node-version` で 22 系を指定しています）。

---

## 2. Cloudflare Workers との接続

配信設定は **`wrangler.jsonc`** にあります。`dist/` の静的ファイルを配信し、トップと記事一覧だけ `src/worker.ts` を通します（[5. note 記事の取り込み](#5-note-記事の取り込み)）。

| 設定 | 内容 |
| --- | --- |
| `name` | `wit-hub`（ダッシュボード上の Worker 名もこれに合わせてください） |
| `main` | `./src/worker.ts`：note 欄を最新の記事に差し替えるスクリプト |
| `assets.directory` | `./dist` |
| `assets.run_worker_first` | スクリプトを通すページ（`/` と `/articles/`）。ほかは静的ファイルを直接配信 |
| `assets.html_handling` | `auto-trailing-slash`：`/about` → `/about/` に 307 リダイレクト |
| `assets.not_found_handling` | `404-page`：存在しない URL には `404.html` をステータス 404 で返す |

### Git 連携（Workers Builds）で自動デプロイする

1. Cloudflare ダッシュボード → **Workers & Pages** → **作成** → **リポジトリをインポート**（Import a repository）
2. GitHub アカウントを接続し、`WitHub-Project/Wit-Hub` を選択
   - 初回は GitHub App「Cloudflare Workers & Pages」を **WitHub-Project 組織にインストール**する画面が出ます（組織のオーナー権限が必要です）
3. 設定を確認して **デプロイ**

   | 項目 | 値 |
   | --- | --- |
   | プロジェクト名（Worker 名） | `wit-hub` |
   | ビルドコマンド | `npm run build` |
   | デプロイコマンド | `npx wrangler deploy`（既定のまま） |
   | ルートディレクトリ | `/`（既定のまま） |
   | 本番ブランチ | `main` |

4. 以降は `main` に push するたびに、自動でビルド・デプロイされます
5. 本番 URL は独自ドメイン `https://withub.jp` です（次項）。`https://wit-hub.withub-pro.workers.dev` でも同じ内容が見えますが、canonical は `withub.jp` を指します

Node.js は `.node-version`（22 系）で指定しています。

### 独自ドメイン

`withub.jp`（DNS は同じ Cloudflare アカウントで管理）を、`wrangler.jsonc` の `routes` でカスタムドメインとして設定しています。デプロイ時に DNS レコードと SSL 証明書は Cloudflare が自動で作ります。

- ドメインを変えるときは、`wrangler.jsonc` の `routes` と `src/config/site.ts` の `url` を両方書き換えて push します（ダッシュボードではなくファイル側で管理します）
- `www.withub.jp` は未設定です。使う場合は `routes` に追加し、`withub.jp` へのリダイレクトルールを作ってください
- `workers.dev` の URL を止めたい場合は `wrangler.jsonc` に `"workers_dev": false` を追加します（ブランチごとのプレビュー URL への影響を確認してから）

### 補足

- `public/_headers` でセキュリティヘッダーと静的アセットの長期キャッシュを設定しています（ビルド時に `dist/` へコピーされ、Workers が読み取ります。ファイル自体は公開されません）
- `main` 以外のブランチに push すると、Workers Builds がプレビュー用のバージョンを作ります。canonical は常に `site.ts` の `url` を指すため、本番の評価には影響しません

---

## 3. 公開前チェックリスト

設定はすべて **`src/config/site.ts`** に集約しています（★印の項目）。

### 必須

- [ ] **`url`**：本番 URL（末尾スラッシュなし）。canonical・OGP・sitemap・robots.txt・RSS・JSON-LD がすべてこの値から生成されます
- [ ] **`contactFormEndpoint`**：お問い合わせフォームの送信先。送信内容は Google スプレッドシート「Wit-Hub お問い合わせ管理」に記録します。[apps-script/contact-form/README.md](apps-script/contact-form/README.md) の手順で Google Apps Script をウェブアプリとしてデプロイし、`https://script.google.com/macros/s/…/exec` を設定します。空のままだとフォームは「準備中」表示になります（ビルド時に警告が出ます）。**AdSense 申請前に必ず設定してください**
- [ ] **運営者情報**：`operator.name` と `/about/` のプロフィール文（`src/pages/about.astro`）が実態と合っているか
- [ ] **記事・プロダクト説明の内容確認**：`src/content/articles/*.md` と `src/data/products.ts` の記述（数値、機能、使い方の流れなど）が実際のツールと一致しているか
- [ ] **プライバシーポリシー / 免責事項**：`src/pages/privacy.astro`・`src/pages/disclaimer.astro` の内容と制定日

### Google Search Console

1. Search Console にサイト（独自ドメインならドメインプロパティ推奨）を登録
2. **サイトマップ** に `sitemap-index.xml` を送信
3. 主要ページを URL 検査でインデックス登録リクエスト

### Google AdSense

1. AdSense にサイトを登録し、パブリッシャー ID（`ca-pub-XXXXXXXXXXXXXXXX`）を取得
2. `adsenseClientId` に設定して再デプロイ
   - `<head>` に AdSense コードと所有権確認用メタタグが出力されます
   - `/ads.txt` が `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0` の形で自動生成されます
3. AdSense 管理画面で「審査をリクエスト」
4. **承認後**、管理画面で広告ユニットを作成し、スロット ID を `adSlots` の各項目に貼り付けて再デプロイ
   - クライアント ID とスロット ID の両方が入った枠だけが HTML に出力されます（空枠は出ません）
   - ファーストビューには広告を置いていません。プライバシーポリシー・免責事項・お問い合わせページには広告を表示しません
   - 記事本文の中盤広告（`articleMid`）は 2 つ目の H2 見出しの直前に自動挿入されます

審査を通りやすくするためのポイント

- 独自記事を **10 本前後** まで増やしてから申請するのが目安です（現在 5 本）
- お問い合わせフォームが実際に送信できる状態にしておく
- EEA・英国・スイスのユーザーに広告を配信する場合は、AdSense の「プライバシーとメッセージ」で Google 認定 CMP（同意管理）を有効にしてください

### アクセス解析（任意）

- GA4 を使う場合は `gaMeasurementId` に `G-XXXXXXXXXX` を設定
- Cloudflare Web Analytics を使う場合はダッシュボードで有効化するだけでコード変更は不要です
- どちらを使う場合も、プライバシーポリシーの「アクセス解析ツールについて」の記述と合っているか確認してください

---

## 4. 記事の追加

`src/content/articles/` に Markdown ファイルを追加します。**ファイル名がそのまま URL** になります（`my-article.md` → `/articles/my-article/`）。

```markdown
---
title: 記事タイトル（<title> と h1 に使用）
description: 検索結果・OGP・一覧に表示する要約（80〜120字目安）
kicker: タイトル上の小見出し
category: 技術解説            # 設計・開発ログ / 技術解説 / トピックス / リリースノート
publishedAt: 2026-12-20
updatedAt: 2026-12-22         # 任意
image: ../../assets/images/articles/my-article.jpg   # 1.91:1 推奨（例 1200×630）
imageAlt: 画像の説明
relatedProduct: wit-landlord  # 任意：brawl-lab / wit-landlord / yorisoi-note
pickup: false                 # true でトップのピックアップに掲載
draft: false                  # true でビルド対象外
---

本文は `## 見出し` から書き始めます（h1 はタイトルから自動生成）。
`##` 見出しから目次が自動生成されます。
```

- 見出し画像は `src/assets/images/articles/` に置くと、AVIF/WebP への変換とサイズ最適化が自動で行われます
- 本文中の外部リンクには `target="_blank" rel="noopener noreferrer"` が自動で付きます
- 日本語の約物（`%`、`」` など）の直後で `**太字**` を閉じて、そのまま文字が続くと太字にならないことがあります。その場合は `<strong>…</strong>` を使ってください
- サイドバーの人気記事ランキングの順番は `site.ts` の `popularArticles` で指定します

---

## 5. note 記事の取り込み

`https://note.com/funame/rss` を読み、トップのピックアップ・新着記事・記事一覧に表示します。読むのは次の 2 回です。

1. **ビルド時**（`src/data/notes.ts`）：その時点の記事を HTML に入れます。下の 2 で読めないときの予備になります
2. **表示のとき**（`src/worker.ts`）：トップと記事一覧の note 欄を最新の記事に差し替えます。再ビルドや鍵の登録は不要です

- note の記事は外部リンク（`note ↗`）として表示し、サイト内にコピーはしません
- ビルド時の RSS の取得は失敗時に最大 3 回まで再試行します。それでも取れなかった場合は次のとおりです
  - **Cloudflare でのビルド**：ビルドを失敗させます。公開中のサイトは前回のデプロイのまま残るので、note 記事がサンプルに置き換わることはありません
  - **ローカルでのビルド**：同梱のサンプル（`FALLBACK_NOTES`）で表示してビルドを続けます
  - note 側の長期障害などで、Cloudflare でもサンプル表示のまま公開したい場合は、Worker の **設定 → ビルド → 変数とシークレット** に `NOTE_RSS_STRICT` = `0` を設定してください

### 新着が載るまでの時間

- 読んだ結果は Cloudflare のキャッシュに置き、1 時間は読み直しません。note に公開した記事は、遅くても 1 時間ほどで載ります。間隔は `src/worker.ts` の `FRESH_MS` で変えられます
- note から読めないときは、前に読めた一覧、それもなければビルド時の一覧を表示します。ページ自体は止まりません
- note 欄の見た目は `FeedRow.astro` と `PickupCard.astro` で決まります。ビルド時に記事 1 件分のひな型も書き出し、スクリプトはその文字だけを置き換えます。目印が消えた状態ではビルドが失敗します（`astro.config.mjs` の `live-notes-check`）
- note 欄のあるページを増やすときは、`wrangler.jsonc` の `run_worker_first` にそのパスを足します
- 手元で動きを見るには、`npm run build` のあとに `npx wrangler dev` を使います（`npm run dev` と `npm run preview` ではビルド時の一覧が出ます）
- スクリプトを通る表示は、Workers 無料プランの 1 日 10 万リクエストの枠を使います
- `.github/workflows/daily-rebuild.yml`（毎日の再ビルド）は、この仕組みの前に使う予定だったものです。シークレット `CLOUDFLARE_DEPLOY_HOOK_URL` が未登録なら何もしないため、残っていても影響はなく、削除してもかまいません

---

## 6. ディレクトリ構成

```
src/
  config/site.ts          サイト全体の設定（URL・AdSense・フォーム等）
  content/articles/       独自記事（Markdown）
  content.config.ts       記事 frontmatter のスキーマ
  data/products.ts        プロダクト情報（一覧・詳細ページ）
  data/notes.ts           note RSS の取得（ビルド時）
  lib/live-notes.ts       note 欄の差し替え
  worker.ts               note 欄を最新にするスクリプト（公開中のサイトで動く）
  layouts/BaseLayout.astro  <head>（meta / OGP / JSON-LD / AdSense）と共通レイアウト
  components/             ヘッダー・フッター・サイドバー・広告枠・カルーセル等
  pages/                  各ページ（robots.txt / ads.txt / rss.xml もここで生成）
  assets/images/          最適化対象の画像
  styles/global.css       デザイントークンと共通スタイル
public/                   favicon・OGP 既定画像・_headers
wrangler.jsonc            Cloudflare Workers の配信設定
.github/workflows/         毎日の再ビルド（現在は不使用）
```

### 生成される主な URL

| URL | 内容 |
| --- | --- |
| `/` | トップ（ヒーロー / プロダクト / 記事ハブ） |
| `/products/`、`/products/{brawl-lab,wit-landlord,yorisoi-note}/` | プロダクト一覧・詳細 |
| `/articles/`、`/articles/<slug>/` | 記事一覧（note と統合）・記事詳細 |
| `/about/` | Wit-Hub とは（運営者情報） |
| `/privacy/`、`/disclaimer/`、`/contact/` | プライバシーポリシー・免責事項・お問い合わせ |
| `/sitemap-index.xml`、`/robots.txt`、`/ads.txt`、`/rss.xml` | 自動生成 |
