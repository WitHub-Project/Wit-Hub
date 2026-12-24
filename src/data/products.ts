import type { ImageMetadata } from 'astro';
import brawlIcon from '../assets/images/products/brawl-lab.png';
import landlordIcon from '../assets/images/products/wit-landlord.png';
import kaigoIcon from '../assets/images/products/yorisoi-note.png';
import villageLogIcon from '../assets/images/products/village-log.png';
import drivingSimulatorIcon from '../assets/images/products/driving-simulator.png';
import type { ProductId } from './product-dates';

export type { ProductId };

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
  /** 向いている人（詳細ページ） */
  forWhom: string[];
  /** できないこと・知っておきたいこと（詳細ページ） */
  limits: string[];
  /** 使い方の流れ */
  flow: { title: string; text: string }[];
  techNotes: string[];
  /** 集計・計算の概要（数字や前提条件） */
  dataNotes: { label: string; value: string }[];
  disclaimer: string;
  /** schema.org SoftwareApplication 用 */
  applicationCategory: string;
  /** 詳細ページの <title>（後ろに「 | Wit-Hub」が付く）。何のツールかが分かる言葉を入れる */
  seoTitle: string;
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
      'ブロラボ（BRAWL LAB）は、ブロスタの戦績検索・環境Tier表・BAN/ピック支援を無料で使える非公式の分析ツールです。「感覚だけでキャラを選ぶのではなく、直近の対戦データをもとに勝ち筋を見つけたい」という課題から生まれました。直近60日のプレイヤー戦績データをもとに、ガチバトルの環境Tier表やマップ別・モード別の相性、ドラフト時のBAN/ピック候補を無料で確認できます。',
    forWhom: [
      '自分の戦績や、得意なキャラ・モードの傾向を調べたい人',
      'いまの環境で強いキャラを、対戦データで確かめたい人',
      'ガチバトルのBAN・ピックの候補を、マップやモードに合わせて絞りたい人',
    ],
    limits: [
      '勝敗やランクの上昇を保証するものではありません',
      '直近60日の集計なので、バランス調整の直後は実際の強さとずれることがあります',
      'Supercellの公式ツールではありません',
    ],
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
      { label: '集計対象', value: '339,458件のプレイヤー戦績（2026年12月24日時点）' },
      { label: '攻略ガイド', value: '14本' },
      { label: '利用料金', value: '無料' },
    ],
    disclaimer:
      '本ツールは非公式ファンツールであり、Supercellによって承認・後援されたものではありません。表示される統計はゲームの仕様変更やバランス調整により実態と異なる場合があります。',
    applicationCategory: 'GameApplication',
    seoTitle: 'ブロラボ（BRAWL LAB）｜ブロスタの戦績検索・Tier表・BAN/ピック支援',
    seoDescription:
      'ブロラボ（BRAWL LAB）は、ブロスタの戦績検索・環境Tier表・BAN/ピック支援・攻略ガイドを無料で提供する非公式分析ツールです。直近60日のプレイヤー戦績をもとに集計しています。',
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
    url: 'https://landlord.withub.jp/',
    features: ['完全ローカル計算', '入力データの外部送信なし', '未来年表・数字つき助言', '無料・登録不要'],
    detailOverview:
      '「大家さんになる前に」は、不動産投資をはじめて検討する人が、営業トークや表面利回りだけに流されず、自身の家計・属性・ローン条件に照らして冷静に判断できるように設計したシミュレーションツールです。入力した家計や年収などの機微なデータは一切サーバーへ送信せず、ブラウザ内のみで完結して計算します。',
    forWhom: [
      '不動産投資がはじめてで、買う前に自分に合うかを確かめたい人',
      '営業の説明や表面利回りだけで決めてよいか迷っている人',
      '空き家や実家を、貸すか売るかで迷っている人',
    ],
    limits: [
      '判定は、入力した数字と決まった計算ルールによる目安で、投資の成果を約束するものではありません',
      '税金はどの名義でも概算です（2026年分・2027年分の制度をもとにした仮の値）',
      '物件の紹介や、専門家への取り次ぎは行っていません',
    ],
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
      { label: '入力内容の外部送信', value: 'なし' },
      { label: '判定', value: '適正 / 条件つき / 見送り の3段階' },
      { label: '利用料金', value: '無料・登録不要' },
    ],
    disclaimer:
      '本ツールの判定および数値は入力条件にもとづく参考シミュレーションであり、特定の投資判断や不動産購入を推奨・保証するものではありません。投資助言・税務相談に該当するものではなく、最終的な判断は税理士・専門家へご相談のうえご自身の責任で行ってください。',
    applicationCategory: 'FinanceApplication',
    seoTitle: '大家さんになる前に｜不動産投資の向き不向きを判定する無料ツール',
    seoDescription:
      '「大家さんになる前に（Wit-LANDLORD）」は、家計・物件・ローン条件を端末内だけで計算し、不動産投資の向き不向きを「適正・条件つき・見送り」の3段階で判定する無料シミュレーターです。',
  },
  {
    id: 'yorisoi-note',
    name: '寄り添いノート',
    alternateName: 'Yorisoi Note',
    shortLabel: '介護・福祉',
    status: '公開中',
    localOnly: true,
    icon: kaigoIcon,
    tagline: '認知症ケアの声かけを、端末の中のAIで支える。',
    summary:
      'バリデーション・メソッドにもとづく認知症ケアの声かけを、端末内のローカルAIでサポートする道具。',
    url: 'https://welfare.withub.jp/',
    features: ['端末内AI処理', 'バリデーション・メソッド', 'プライバシー配慮'],
    detailOverview:
      '介護の現場やご家族が認知症の方と向き合う際、感情に寄り添う声かけ（バリデーション・メソッド）を考える負担を少しでも和らげるために試作したデモツールです。デリケートな相談内容をクラウドに送らずに済むよう、端末内で動作するAI構成を採用しています。',
    forWhom: [
      '認知症のご家族への声かけに迷っている人',
      '介護の現場で、否定せずに受け止める言い方の例を知りたい人',
      '相談の内容をクラウドに送らずにAIを使いたい人',
    ],
    limits: [
      '医療行為・診断・専門的な介護の助言の代わりにはなりません',
      '緊急のときや体調の変化があるときは、このツールではなく、医師・看護師・救急（119）に連絡してください',
      'AIが出す例には、状況に合わない表現が含まれることがあります',
    ],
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
    seoTitle: '寄り添いノート｜認知症の方への声かけを支える端末内AIツール',
    seoDescription:
      '寄り添いノートは、バリデーション・メソッドにもとづく認知症ケアの声かけを、相談内容を外部に送らない端末内AIで支援するデモ版ツールです（医療行為・診断には該当しません）。',
  },
  {
    id: 'village-log',
    name: 'Village Log',
    alternateName: 'VILLAGE LOG',
    shortLabel: '人狼ゲーム',
    status: '公開中',
    localOnly: true,
    icon: villageLogIcon,
    tagline: 'ひとりでも、対面でも。人狼の推理を手伝う。',
    summary:
      'CPUと人狼ゲームを遊べる「一人で遊ぶ」（練習・対戦）と、実際の人狼で発言の記録と推理を手伝う「リアルで使う」のブラウザアプリ。音声入力は端末内のローカルAIで文字にします。',
    url: 'https://village-log.withub.jp/',
    features: ['CPUと遊ぶソロプレイ', '練習モードで推理とアドバイス', '5〜12人村・役職を選べる', '端末内AIの音声入力', '記録は端末内だけに保存'],
    detailOverview:
      'Village Log は、自分以外のプレイヤーをCPUが担当して人狼ゲームを遊べる「一人で遊ぶ」と、実際の人狼ゲームで発言の記録と推理を手伝う「リアルで使う」の2つの使い方を用意したブラウザアプリです。リアルの村の音声入力では、話した声を端末内のローカルAI（音声認識）で文字にし、音声は保存も送信もしません。対局の記録も端末の中だけに保存し、外へ送りません。',
    forWhom: [
      '人数が集まらなくても、一人で人狼ゲームを遊びたい人',
      '役職の動き方や話し方を、実戦の前に練習したい人',
      '対面の人狼で、発言の記録や矛盾の整理を手伝ってほしい人',
    ],
    limits: [
      'ほかの人との通信対戦はできません。一人で遊ぶときの相手は、すべてCPUです',
      '通話アプリを使うオンライン人狼の音声は取り込めません',
      '大会や、ツールの使用を禁止している卓では使わないでください',
    ],
    flow: [
      { title: '村を作る', text: '5〜12人村の構成か手動で人数と役職を決め、自分の役職をおまかせか練習したい役職から選びます。' },
      { title: '進め方を選ぶ', text: '難易度（初級・中級・上級）と1日の議論の長さを決め、対戦か、推理とアドバイスを見ながらの練習かを選びます。' },
      { title: '対局を振り返る', text: '終えた対局は「過去の対局」から見直し、次の推理に生かします。' },
    ],
    techNotes: [
      '対局の記録は端末内だけに保存し、外部へ送信しない設計（保存期間は30〜365日から選択）',
      'アドバイスは慣れに合わせて、初心者向け（聞き方・整理の仕方）と中級者向け（主張の組み立て）の2段階',
      '大会やツールの使用を禁止している卓では使わないよう、起動画面と設定で案内',
      '音声認識のAIモデル（約160MB）は音声入力を始めるときに同じサイトから端末に保存し、推論もブラウザの中で実行。CPUのセリフとアドバイスは用意した文から選び、AIが文を作ることはない',
    ],
    dataNotes: [
      { label: '保存場所', value: 'お使いの端末（ブラウザ）内のみ' },
      { label: '対応人数', value: '5〜12人村（手動設定も可）' },
      { label: '音声認識', value: '端末内のローカルAI（音声は送信しない）' },
      { label: '外部送信', value: 'アクセス解析とお問い合わせのみ。読み上げは、声によって文が声の提供会社に送られることがあります' },
      { label: '利用料金', value: '無料・登録不要' },
    ],
    disclaimer:
      '本ツールの推理やアドバイスは参考情報であり、正しさや勝敗を保証するものではありません。大会や、ツールの使用を禁止している卓では使わないでください。',
    applicationCategory: 'GameApplication',
    seoTitle: 'Village Log｜人狼ゲームを一人でCPUと遊べる無料ブラウザアプリ',
    seoDescription:
      'Village Log は、CPUと人狼ゲームを一人で遊べるソロプレイと、対面の人狼で発言の記録と推理を手伝うリアル支援をひとつにした無料のブラウザアプリです。音声入力は端末内のローカルAIで文字にし、記録は端末内だけに保存します。',
  },
  {
    id: 'driving-simulator',
    name: '運転練習シミュレーター',
    alternateName: 'Driving Simulator',
    shortLabel: '運転練習',
    status: '公開中',
    localOnly: true,
    icon: drivingSimulatorIcon,
    tagline: '発進の手順からバック駐車まで。画面の中で運転を練習する。',
    summary: 'オートマ車の運転操作をブラウザで練習できる3Dシミュレーター。教習所・駐車場・市街地・郊外と高速道路の4つの場所で、シートベルトや始動からの発進手順、ミラーでの確認、バック駐車などを練習できます。',
    url: 'https://funame11.github.io/Driving-Simulator/',
    features: ['教習所から高速道路まで22の練習', 'バック駐車の助言とふりかえり', '後方が映るミラーとバックモニター', '8種類の車、昼夜や雨も選べる', 'キーボードとタッチ操作に対応'],
    detailOverview: '運転練習シミュレーターは、車の運転操作を実際の車に近い手順と動きで練習するためのブラウザアプリです。発進までの手順を1つずつ理由つきで案内し、バック駐車ではハンドルを回す向きや枠とのすき間を表示します。S字・クランク・坂道発進・縦列駐車・高速道路の合流など、場所ごとに合わせて22の練習を用意しています。対応しているのはオートマ車（AT）だけです。',
    forWhom: [
      '発進の手順や駐車を、教習の前後に画面で確かめたい人',
      '運転から離れていて、操作の流れを思い出したい人',
      'バック駐車で、ハンドルを回す向きを練習したい人',
    ],
    limits: [
      'オートマ車（AT）だけに対応しています。マニュアル車のクラッチ操作は練習できません',
      '歩行者や自転車は登場しません',
      '実際の運転や、教習所での教習の代わりにはなりません',
    ],
    flow: [
      { title: '練習を選ぶ', text: '4つの場所と22の練習から選び、車・時間帯・天気・ほかの車の有無を決めます。' },
      { title: '運転する', text: 'パソコンはキーボード、スマホやタブレットは画面上のハンドルとペダルで操作し、発進までは手順の案内に沿って進めます。' },
      { title: 'ふりかえる', text: '駐車の練習では、枠に止めてシフトをPに入れると、真上から見た図でよかった点と次の課題を確認できます。' },
    ],
    techNotes: [
      '3D表示に three.js を使い、車の動き・街並み・音はプログラムで作成',
      '空・路面・壁などの表面に、Poly Haven と ambientCG の CC0 素材を加工して使用',
      'GitHub Pages で公開',
    ],
    dataNotes: [
      { label: '保存場所', value: '設定と駐車の練習結果を、使っている端末のブラウザ内だけに保存' },
      { label: '対応環境', value: 'パソコン・スマホ・タブレット（3D表示に対応したブラウザが必要）' },
      { label: '対応する車', value: 'オートマ車（AT）のみ・8種類' },
      { label: '外部送信', value: 'アクセス解析や、設定・運転の記録の送信はなし' },
      { label: '利用料金', value: '無料・登録不要' },
    ],
    disclaimer: '本ツールは運転操作の練習を補助するもので、実際の運転や教習の代わりにはなりません。車の寸法や動きは一般的な値に近づけたもので、特定の車種の再現ではなく、歩行者や自転車も登場しません。実際の運転では、交通ルールと現地の標識、教習所などの指導に従ってください。',
    applicationCategory: 'EducationalApplication',
    seoTitle: '運転練習シミュレーター｜発進やバック駐車を練習できる無料ツール',
    seoDescription: '運転練習シミュレーターは、発進の手順やミラーでの確認、バック駐車、高速道路の合流などをブラウザで練習できる無料の3Dシミュレーターです。オートマ車専用で、パソコンのキーボードとスマホのタッチ操作に対応。登録は不要です。',
  },
];

export const getProduct = (id: string): Product | undefined => PRODUCTS.find((p) => p.id === id);
