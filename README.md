# Wit-Hub

「知恵とデータで、日常の判断を研ぎ澄ます。」— Wit-Hub 公式サイト（プロダクトハブ＆メディア）のソースです。

- **Astro（静的サイト生成）+ Tailwind CSS v4 + Markdown 記事**
- 全ページを HTML として事前生成し、Cloudflare Pages で配信する想定です
- SEO（canonical / OGP / 構造化データ / sitemap / robots.txt / RSS）と Google AdSense 審査に必要なページ・設定を組み込み済みです

---

## 1. 開発

```bash
npm install
npm run dev       # http://localhost:4321 で開発サーバー
npm run build     # dist/ に本番ビルド
npm run preview   # ビルド結果をローカルで確認
npm run check     # 型・テンプレートのチェック
```

Node.js **22.23.4 以上**が必要です（`.node-version` で 22 系を指定しています）。

---

## 2. Cloudflare Pages との接続

1. Cloudflare ダッシュボード → **Workers & Pages** → **作成** → **Pages** → **Git に接続** でこのリポジトリを選択
2. ビルド設定

   | 項目 | 値 |
   | --- | --- |
   | フレームワーク プリセット | Astro |
   | ビルドコマンド | `npm run build` |
   | ビルド出力ディレクトリ | `dist` |
   | 環境変数（任意） | `NODE_VERSION` = `22`（`.node-version` があれば不要） |

3. 初回デプロイ後、**カスタムドメイン** タブで独自ドメインを追加
4. 独自ドメインを使う場合は、`src/config/site.ts` の `url` をそのドメインに書き換えて再デプロイ（下記チェックリスト参照）

補足

- `public/_headers` でセキュリティヘッダーと静的アセットの長期キャッシュを設定しています
- 存在しない URL には `dist/404.html`（noindex）が自動で返ります
- `*.pages.dev` のプレビュー用 URL は Cloudflare 側で自動的に noindex になります。本番の `*.pages.dev` を独自ドメインへ寄せたい場合は、Cloudflare の **Bulk Redirects** で 301 リダイレクトを設定してください

---

## 3. 公開前チェックリスト

設定はすべて **`src/config/site.ts`** に集約しています（★印の項目）。

### 必須

- [ ] **`url`**：本番 URL（末尾スラッシュなし）。canonical・OGP・sitemap・robots.txt・RSS・JSON-LD がすべてこの値から生成されます
- [ ] **`contactFormEndpoint`**：お問い合わせフォームの送信先。[Formspree](https://formspree.io/) などでフォームを作成し、`https://formspree.io/f/xxxxxxxx` を設定します。空のままだとフォームは「準備中」表示になります（ビルド時に警告が出ます）。**AdSense 申請前に必ず設定してください**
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
category: 技術解説            # 設計・開発ログ / 技術解説 / リリースノート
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

`src/data/notes.ts` がビルド時に `https://note.com/minomako39/rss` を取得し、トップのピックアップ・新着記事・記事一覧に表示します。

- note の記事は外部リンク（`note ↗`）として表示し、サイト内にコピーはしません
- RSS の取得は失敗時に最大 3 回まで再試行します。それでも取れなかった場合は次のとおりです
  - **Cloudflare Pages でのビルド**：ビルドを失敗させます。公開中のサイトは前回のデプロイのまま残るので、note 記事がサンプルに置き換わることはありません
  - **ローカルでのビルド**：同梱のサンプル（`FALLBACK_NOTES`）で表示してビルドを続けます
  - note 側の長期障害などで、Cloudflare でもサンプル表示のまま公開したい場合は、Cloudflare Pages の環境変数に `NOTE_RSS_STRICT` = `0` を設定してください

### 毎日の自動反映（GitHub Actions）

note の新着はビルド時に取り込むため、`.github/workflows/daily-rebuild.yml` が **毎日 6:17（日本時間）** に Cloudflare Pages の再ビルドを依頼します。使い始めるには次の 2 つの設定が必要です。

1. **Cloudflare**：Pages プロジェクトの **設定 → ビルド → デプロイフック** で「フックを追加」（名前は任意、ブランチは `main`）し、表示された URL をコピー
2. **GitHub**：リポジトリの **Settings → Secrets and variables → Actions → New repository secret** で、名前 `CLOUDFLARE_DEPLOY_HOOK_URL`、値にコピーした URL を登録

- 登録後、GitHub の **Actions** タブ → 「Daily rebuild (note RSS)」→ **Run workflow** で手動実行すると、すぐに動作を確認できます
- シークレットが未登録の間は、警告を出して何もせずに終了します
- 実行時刻を変えるときは、ワークフローの `cron` を書き換えます（UTC 指定。日本時間から 9 時間引いた時刻）
- デプロイフックの URL を知っている人は誰でもビルドを起動できるため、URL は公開しないでください（漏れた場合は Cloudflare でフックを削除して作り直します）
- 1 日 1 回のビルドなら、Cloudflare Pages 無料プランのビルド上限（月 500 回）にも GitHub Actions の無料枠にも十分収まります

---

## 6. ディレクトリ構成

```
src/
  config/site.ts          サイト全体の設定（URL・AdSense・フォーム等）
  content/articles/       独自記事（Markdown）
  content.config.ts       記事 frontmatter のスキーマ
  data/products.ts        プロダクト情報（一覧・詳細ページ）
  data/notes.ts           note RSS の取得
  layouts/BaseLayout.astro  <head>（meta / OGP / JSON-LD / AdSense）と共通レイアウト
  components/             ヘッダー・フッター・サイドバー・広告枠・カルーセル等
  pages/                  各ページ（robots.txt / ads.txt / rss.xml もここで生成）
  assets/images/          最適化対象の画像
  styles/global.css       デザイントークンと共通スタイル
public/                   favicon・OGP 既定画像・_headers
.github/workflows/         note 新着を反映する毎日の再ビルド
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
