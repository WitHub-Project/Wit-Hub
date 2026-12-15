import type { ImageMetadata } from 'astro';
import brawlIcon from '../assets/images/products/brawl-lab.png';
import landlordIcon from '../assets/images/products/wit-landlord.png';
import kaigoIcon from '../assets/images/products/yorisoi-note.png';

export type ProductId = 'brawl-lab' | 'wit-landlord' | 'yorisoi-note';

export interface Product {
  id: ProductId;
  name: string;
  /** 正式名称（英字表記など） */
  alternateName?: string;
  shortLabel: string;
  status: '公開中' | 'デモ版';
  localOnly: boolean;
  icon: ImageMetadata;
  tagline: string;
  summary: string;
  url: string;
  features: string[];
  detailOverview: string;
  /** 使い方の流れ */
  flow: { title: string; text: string }[];
  techNotes: string[];
  /** 集計・計算の概要（数字や前提条件） */
  dataNotes: { label: string; value: string }[];
  disclaimer: string;
  /** schema.org SoftwareApplication 用 */
  applicationCategory: string;
  seoDescription: string;
}

export const PRODUCTS: Product[] = [
  {
    id: 'brawl-lab',
    name: 'ブロラボ（BRAWL LAB）',
    alternateName: 'BRAWL LAB',
    shortLabel: 'ゲーム分析',
    status: '公開中',
    localOnly: false,
    icon: brawlIcon,
    tagline: 'ひらめきに、データをプラス。',
    summary:
      'ブロスタのプレイヤー戦績検索・環境Tier表・BAN/ピック支援・攻略ガイドを無料で提供する分析ツール。',
    url: 'https://brawl-lab.sozai-hub.com/',
    features: ['公式APIデータ集計', '環境Tier表・勝率分析', 'BAN / ピック支援', '攻略ガイド14本'],
    detailOverview:
      '「感覚だけでキャラを選ぶのではなく、直近の対戦データをもとに勝ち筋を見つけたい」という課題から生まれた非公式ファンツールです。直近60日のプレイヤー戦績データをもとに、ガチバトルの環境Tier表やマップ別・モード別の相性、ドラフト時のBAN/ピック候補を無料で確認できます。',
    flow: [
      { title: '自分を知る', text: 'プレイヤータグで戦績を検索し、得意なキャラやモードの傾向を確認します。' },
      { title: '環境を読む', text: '直近の対戦データから作成した環境Tier表で、いま強いキャラを把握します。' },
      { title: 'ピックを決める', text: 'マップ・モード別の相性とBAN/ピック支援で、試合前の判断材料をそろえます。' },
    ],
    techNotes: [
      'Brawl Stars公式APIの対戦ログを継続収集し、サンプル数や信頼区間を意識したTierスコアを算出',
      '初心者から上級者まで使いこなせるよう、画面解説や統計の読み方ガイドをサイト内に整備',
      '日本語・英語のバイリンガル表示に対応',
    ],
    dataNotes: [
      { label: '集計期間', value: '直近60日' },
      { label: '集計対象', value: '270,474件の対戦ログ' },
      { label: '攻略ガイド', value: '14本' },
      { label: '利用料金', value: '無料' },
    ],
    disclaimer:
      '本ツールは非公式ファンツールであり、Supercellによって承認・後援されたものではありません。表示される統計はゲームの仕様変更やバランス調整により実態と異なる場合があります。',
    applicationCategory: 'GameApplication',
    seoDescription:
      'ブロラボ（BRAWL LAB）は、ブロスタの戦績検索・環境Tier表・BAN/ピック支援・攻略ガイドを無料で提供する非公式分析ツールです。直近60日・270,474件の対戦ログをもとに集計しています。',
  },
  {
    id: 'wit-landlord',
    name: '大家さんになる前に',
    alternateName: 'Wit-LANDLORD',
    shortLabel: '不動産・マネー',
    status: '公開中',
    localOnly: true,
    icon: landlordIcon,
    tagline: 'その不動産投資、あなたに合っていますか。',
    summary:
      '背景・家計・物件・ローンを入力すると端末内だけで計算し「適正・条件つき・見送り」を判定。入力内容は端末外に送りません。',
    url: 'https://withub-project.github.io/Wit-LANDLORD/',
    features: ['完全ローカル計算', 'データ外部送信なし', '未来年表・数字つき助言', '無料・登録不要'],
    detailOverview:
      '不動産投資をはじめて検討する人が、営業トークや表面利回りだけに流されず、自身の家計・属性・ローン条件に照らして冷静に判断できるように設計したシミュレーションツールです。入力した家計や年収などの機微なデータは一切サーバーへ送信せず、ブラウザ内のみで完結して計算します。',
    flow: [
      { title: '背景・家計を入力', text: '年収や貯蓄、家計の状況など、判断の前提となる情報を入力します。' },
      { title: '物件・ローンを入力', text: '物件種別・築年数・借入額・金利タイプなどの条件を入力します。' },
      { title: '判定と年表を確認', text: '「適正・条件つき・見送り」の3段階判定と、長期の未来年表・数字つきの助言を確認します。' },
    ],
    techNotes: [
      '入力データは100%クライアントサイド（端末内）で処理し、外部サーバーへの送信を排除',
      '物件種別・築年数・金利タイプ・青色申告控除や法人化コストなど実務的な前提条件をモデル化',
      '単なる利回りではなく、長期キャッシュフローと「適正・条件つき・見送り」の明確な判断軸を提示',
    ],
    dataNotes: [
      { label: '計算場所', value: 'お使いの端末（ブラウザ）内のみ' },
      { label: '外部送信', value: 'なし' },
      { label: '判定', value: '適正 / 条件つき / 見送り の3段階' },
      { label: '利用料金', value: '無料・登録不要' },
    ],
    disclaimer:
      '本ツールの判定および数値は入力条件にもとづく参考シミュレーションであり、特定の投資判断や不動産購入を推奨・保証するものではありません。投資助言・税務相談に該当するものではなく、最終的な判断は税理士・専門家へご相談のうえご自身の責任で行ってください。',
    applicationCategory: 'FinanceApplication',
    seoDescription:
      '「大家さんになる前に（Wit-LANDLORD）」は、家計・物件・ローン条件を端末内だけで計算し、不動産投資の向き不向きを「適正・条件つき・見送り」の3段階で判定する無料シミュレーターです。',
  },
  {
    id: 'yorisoi-note',
    name: '寄り添いノート',
    alternateName: 'Yorisoi Note',
    shortLabel: '介護・福祉',
    status: 'デモ版',
    localOnly: true,
    icon: kaigoIcon,
    tagline: '認知症ケアの声かけを、端末の中のAIで支える。',
    summary:
      'バリデーション・メソッドにもとづく認知症ケアの声かけを、端末内のローカルAIでサポートする道具（デモ版・未監修）。',
    url: 'https://withub-project.github.io/kaigo-test/',
    features: ['端末内AI処理', 'バリデーション・メソッド', 'プライバシー配慮', 'デモ版・未監修'],
    detailOverview:
      '介護の現場やご家族が認知症の方と向き合う際、感情に寄り添う声かけ（バリデーション・メソッド）を考える負担を少しでも和らげるために試作したデモツールです。デリケートな相談内容をクラウドに送らずに済むよう、端末内で動作するAI構成を採用しています。',
    flow: [
      { title: '場面を書き留める', text: 'いま困っている場面やご本人の言葉を、端末の中だけで入力します。' },
      { title: '声かけのヒントを得る', text: '感情に寄り添うバリデーションの考え方に沿った声かけ例を、端末内のAIが提案します。' },
      { title: '専門家と相談する', text: 'ヒントはあくまで参考です。実際のケア方針は医師・ケアマネジャー等と相談してください。' },
    ],
    techNotes: [
      'プライバシー保護を最優先し、外部APIへ相談内容を送信しない端末内AIアーキテクチャを検証',
      'バリデーション・メソッドの考え方に沿った応答設計をプロトタイピング',
      '現在デモ版（未監修）として公開し、UI・使い勝手の改善を継続中',
    ],
    dataNotes: [
      { label: 'AI処理', value: '端末内（ブラウザ）で推論' },
      { label: '相談内容の外部送信', value: 'なし' },
      { label: '提供形態', value: 'デモ版（専門家による未監修）' },
      { label: '利用料金', value: '無料' },
    ],
    disclaimer:
      '本ツールは開発中のデモ版（専門家による未監修）です。医療行為・診断・専門的な介護助言に代わるものではありません。実際のケア方針は医師・ケアマネジャー等の専門家にご相談ください。',
    applicationCategory: 'HealthApplication',
    seoDescription:
      '寄り添いノートは、バリデーション・メソッドにもとづく認知症ケアの声かけを、相談内容を外部に送らない端末内AIで支援するデモ版ツールです（医療行為・診断には該当しません）。',
  },
];

export const getProduct = (id: string): Product | undefined => PRODUCTS.find((p) => p.id === id);
