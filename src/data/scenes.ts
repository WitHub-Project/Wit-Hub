/**
 * トップの絵・公開プロダクトのカード・ヘッダーのメニューで使う「描き下ろしの図形」
 *
 * - 1つの場面は 27 個の図形（絶対配置の span）でできています。どの場面も同じ個数なので、位置・大きさ・色を変えるだけで別の絵に組み変わります
 * - 座標は 700×640 のキャンバス上の値で書き、出力時に % へ変換します
 * - ブラウザ側のスクリプトからも読み込むため、画像（ImageMetadata）を持つ products.ts は import しないでください
 */
import type { ProductId } from './product-dates';

export interface Shape {
  left: string;
  top: string;
  width: string;
  height: string;
  borderRadius: string;
  background: string;
  transform: string;
  clipPath: string;
}

export interface Scene {
  id: ProductId;
  bg: string;
  fg: string;
  /** その道具でできること（トップの切り替えボタン・メニュー） */
  want: string;
  /** スマホ幅で使う短い名前 */
  short: string;
  shapes: Shape[];
}

const W = 700;
const H = 640;
const COUNT = 27;
/** 13・14 番は人狼の耳（台形）、26 番は星。形を保ったまま切り替えるため、番号を固定しています */
const EARS = [13, 14];
const STAR = 26;

interface Raw {
  x: number;
  y: number;
  w: number;
  h: number;
  r: string;
  c: string;
  rot: number;
  ear?: boolean;
}

const ORANGE = '#e8590c';
const AMBER = '#ff8a3c';
const CREAM = '#fff6ec';
const NAVY = '#0f4c63';
const DARK = '#0c1a22';
const PALE = '#dfe8ea';
const CIRCLE = '50% 50% 50% 50%';
const SQUARE = '0% 0% 0% 0%';
const LEAF = '100% 0% 100% 0%';

const box = (x: number, y: number, w: number, h: number, r: string, c: string, rot = 0): Raw => ({ x, y, w, h, r, c, rot });
const dot = (x: number, y: number, c: string): Raw => box(x, y, 0, 0, CIRCLE, c);
const fill = (a: Raw[], f: (i: number) => Raw): Raw[] => {
  for (let i = 0; i < COUNT; i++) if (!a[i]) a[i] = f(i);
  return a;
};

/** 不動産：マンション */
const building = (): Raw[] => {
  const a = [box(120, 46, 500, 700, SQUARE, '#1b6784'), box(341, 190, 64, 64, SQUARE, AMBER)];
  for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) if (!(j === 1 && i === 2)) a.push(box(155 + i * 93, 88 + j * 102, 64, 64, SQUARE, '#0a3647'));
  a[STAR] = dot(373, 222, AMBER);
  return a;
};

/** 介護：重なり合う2つの円 */
const circles = (): Raw[] => {
  const R = 196;
  const d = (R * Math.SQRT2) / 2;
  const cx = 350;
  const cy = 322;
  const a = [
    box(cx + d - R, cy - R, 2 * R, 2 * R, CIRCLE, CREAM),
    box(cx - d - R, cy - R, 2 * R, 2 * R, CIRCLE, ORANGE),
    box(cx - R / 2, cy - R / 2, R, R, LEAF, NAVY, -45),
  ];
  return fill(a, (i) => (i % 2 ? dot(cx - d, cy, ORANGE) : dot(cx + d, cy, CREAM)));
};

/** 運転：バック駐車 */
const parking = (): Raw[] => {
  const a: Raw[] = [];
  a[1] = box(281, 64, 138, 270, '32% 32% 32% 32% / 16% 16% 16% 16%', ORANGE);
  [44, 244, 444, 644].forEach((x, i) => {
    a[[0, 3, 4, 5][i]] = box(x, -20, 12, 390, SQUARE, '#ffffff');
  });
  a[2] = box(303, 196, 94, 54, '16% 16% 26% 26% / 30% 30% 34% 34%', DARK);
  a[6] = box(306, 112, 88, 36, '30% 30% 14% 14% / 60% 60% 26% 26%', DARK);
  a[7] = box(298, 315, 28, 10, SQUARE, CREAM);
  a[8] = box(374, 315, 28, 10, SQUARE, CREAM);
  for (let i = 0; i < 11; i++) {
    const t = i / 10;
    const u = 1 - t;
    const x = u * u * 350 + 2 * u * t * 350 + t * t * 690;
    const y = u * u * 378 + 2 * u * t * 568 + t * t * 568;
    a[9 + i] = box(x - 6, y - 6, 12, 12, CIRCLE, NAVY);
  }
  return fill(a, () => dot(350, 200, ORANGE));
};

/** 人狼：村人の中に1人だけ耳がある */
const village = (): Raw[] => {
  const a: Raw[] = [];
  const D = 122;
  const X = (i: number) => 47 + i * 161;
  const Y = (j: number) => 66 + j * 172;
  a[1] = box(X(2), Y(1), D, D, CIRCLE, AMBER);
  let k = 2;
  for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) if (!(j === 1 && i === 2)) a[k++] = box(X(i), Y(j), D, D, CIRCLE, PALE);
  const cx = X(2) + D / 2;
  const cy = Y(1) + D / 2;
  a[13] = { ...box(cx - 63, cy - 88, 56, 72, SQUARE, AMBER, -20), ear: true };
  a[14] = { ...box(cx + 7, cy - 88, 56, 72, SQUARE, AMBER, 20), ear: true };
  a[0] = dot(cx, cy, AMBER);
  return fill(a, (i) => dot(X(i % 4) + D / 2, Y(i % 3) + D / 2, PALE));
};

/** ブロスタ：戦績の棒グラフと星 */
const chart = (): Raw[] => {
  const a: Raw[] = [];
  const bar = (i: number, h: number, c: string) => box(48 + i * 126, 640 - h, 100, h + 20, SQUARE, c);
  a[1] = bar(3, 470, CREAM);
  a[0] = bar(0, 70, DARK);
  a[2] = bar(1, 180, DARK);
  a[3] = bar(2, 320, DARK);
  a[4] = bar(4, 250, DARK);
  a[STAR] = box(426, 50, 100, 96, SQUARE, CREAM);
  return fill(a, (i) => dot(48 + (i % 5) * 126 + 50, 600, DARK));
};

const pc = (v: number, total: number) => `${((v / total) * 100).toFixed(2)}%`;
const clip = (a: Raw, i: number) => {
  if (i === STAR) return 'polygon(50% 0%, 61.8% 35%, 98% 35%, 69% 57%, 79% 91%, 50% 70%, 21% 91%, 31% 57%, 2% 35%, 38.2% 35%)';
  if (!EARS.includes(i)) return 'none';
  return a.ear ? 'polygon(50% 0%, 50% 0%, 100% 100%, 0% 100%)' : 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)';
};
const toShapes = (raw: Raw[]): Shape[] =>
  raw.map((a, i) => ({
    left: pc(a.x, W),
    top: pc(a.y, H),
    width: pc(a.w, W),
    height: pc(a.h, H),
    borderRadius: a.r.includes('/') ? a.r : `${a.r} / ${a.r}`,
    background: a.c,
    transform: `rotate(${a.rot}deg)`,
    clipPath: clip(a, i),
  }));

/** トップで切り替わる順番 */
export const SCENES: Scene[] = [
  { id: 'wit-landlord', bg: NAVY, fg: '#ffffff', want: '不動産投資が合うか確かめる', short: '不動産投資', shapes: toShapes(building()) },
  { id: 'yorisoi-note', bg: '#f7c59b', fg: '#14171a', want: '認知症の方への声かけを考える', short: '認知症ケア', shapes: toShapes(circles()) },
  { id: 'driving-simulator', bg: '#bfd6de', fg: '#14171a', want: '運転操作と駐車を練習する', short: '運転練習', shapes: toShapes(parking()) },
  { id: 'village-log', bg: DARK, fg: '#ffffff', want: '人狼を一人で練習する', short: '人狼', shapes: toShapes(village()) },
  { id: 'brawl-lab', bg: '#f07a2a', fg: '#14171a', want: 'ブロスタの戦績と環境を調べる', short: 'ブロスタ', shapes: toShapes(chart()) },
];

export const getScene = (id: ProductId): Scene | undefined => SCENES.find((s) => s.id === id);

export const shapeStyle = (s: Shape): string =>
  `left:${s.left};top:${s.top};width:${s.width};height:${s.height};border-radius:${s.borderRadius};background:${s.background};transform:${s.transform};clip-path:${s.clipPath}`;
