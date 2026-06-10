export const CATEGORIES = ['ドリンク', 'フード', 'デザート', '物販'] as const;

export type Category = (typeof CATEGORIES)[number];

export interface SaleRecord {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  category: Category;
  product: string;
  quantity: number;
  unitPrice: number;
}

export function recordTotal(r: SaleRecord): number {
  return r.quantity * r.unitPrice;
}
