import { Category, SaleRecord } from './types';

interface ProductDef {
  category: Category;
  product: string;
  unitPrice: number;
  /** 1日あたりの平均販売数 */
  baseQty: number;
}

const PRODUCTS: ProductDef[] = [
  { category: 'ドリンク', product: 'ブレンドコーヒー', unitPrice: 450, baseQty: 28 },
  { category: 'ドリンク', product: 'カフェラテ', unitPrice: 550, baseQty: 22 },
  { category: 'ドリンク', product: '紅茶', unitPrice: 500, baseQty: 10 },
  { category: 'フード', product: 'サンドイッチ', unitPrice: 680, baseQty: 14 },
  { category: 'フード', product: 'パスタセット', unitPrice: 1180, baseQty: 9 },
  { category: 'フード', product: 'カレーライス', unitPrice: 980, baseQty: 7 },
  { category: 'デザート', product: 'チーズケーキ', unitPrice: 580, baseQty: 8 },
  { category: 'デザート', product: 'プリン', unitPrice: 480, baseQty: 6 },
  { category: '物販', product: 'コーヒー豆 200g', unitPrice: 1400, baseQty: 3 },
  { category: '物販', product: 'オリジナルマグ', unitPrice: 1800, baseQty: 1 },
];

/** 再現性のある疑似乱数（mulberry32） */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** 過去180日分のサンプル売上データを生成する */
export function generateSeedData(today = new Date()): SaleRecord[] {
  const rand = mulberry32(20260610);
  const records: SaleRecord[] = [];
  let id = 1;

  for (let back = 180; back >= 0; back--) {
    const d = new Date(today);
    d.setDate(d.getDate() - back);
    const dateKey = toDateKey(d);
    const dow = d.getDay();
    // 週末は客足が増える。ゆるやかな成長トレンドも乗せる
    const weekendBoost = dow === 0 || dow === 6 ? 1.35 : 1;
    const trend = 1 + (180 - back) * 0.001;

    for (const p of PRODUCTS) {
      const noise = 0.6 + rand() * 0.8;
      const qty = Math.round(p.baseQty * weekendBoost * trend * noise);
      if (qty <= 0) continue;
      records.push({
        id: `seed-${id++}`,
        date: dateKey,
        category: p.category,
        product: p.product,
        quantity: qty,
        unitPrice: p.unitPrice,
      });
    }
  }
  return records;
}

export const PRODUCT_PRESETS = PRODUCTS.map(({ category, product, unitPrice }) => ({
  category,
  product,
  unitPrice,
}));
