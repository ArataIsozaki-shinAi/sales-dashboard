import { toDateKey } from './seed';
import { Category, SaleRecord, recordTotal } from './types';

export function yen(n: number): string {
  return `¥${n.toLocaleString('ja-JP')}`;
}

function monthKey(dateKey: string): string {
  return dateKey.slice(0, 7); // YYYY-MM
}

export interface DailyPoint {
  date: string; // YYYY-MM-DD
  label: string; // M/D
  total: number;
}

/** 直近 days 日の日別売上（売上ゼロの日も0で埋める） */
export function dailySeries(records: SaleRecord[], days: number, today = new Date()): DailyPoint[] {
  const map = new Map<string, number>();
  for (const r of records) map.set(r.date, (map.get(r.date) ?? 0) + recordTotal(r));

  const points: DailyPoint[] = [];
  for (let back = days - 1; back >= 0; back--) {
    const d = new Date(today);
    d.setDate(d.getDate() - back);
    const key = toDateKey(d);
    points.push({
      date: key,
      label: `${d.getMonth() + 1}/${d.getDate()}`,
      total: map.get(key) ?? 0,
    });
  }
  return points;
}

export interface MonthlyPoint {
  month: string; // YYYY-MM
  label: string; // M月
  total: number;
}

/** 直近 months ヶ月の月別売上 */
export function monthlySeries(records: SaleRecord[], months: number, today = new Date()): MonthlyPoint[] {
  const map = new Map<string, number>();
  for (const r of records) {
    const key = monthKey(r.date);
    map.set(key, (map.get(key) ?? 0) + recordTotal(r));
  }

  const points: MonthlyPoint[] = [];
  for (let back = months - 1; back >= 0; back--) {
    const d = new Date(today.getFullYear(), today.getMonth() - back, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    points.push({ month: key, label: `${d.getMonth() + 1}月`, total: map.get(key) ?? 0 });
  }
  return points;
}

/** 指定月（YYYY-MM、省略時は今月）のカテゴリ別売上 */
export function categoryBreakdown(
  records: SaleRecord[],
  month?: string,
  today = new Date(),
): { category: Category; total: number }[] {
  const target = month ?? monthKey(toDateKey(today));
  const map = new Map<Category, number>();
  for (const r of records) {
    if (monthKey(r.date) !== target) continue;
    map.set(r.category, (map.get(r.category) ?? 0) + recordTotal(r));
  }
  return [...map.entries()]
    .map(([category, total]) => ({ category, total }))
    .sort((a, b) => b.total - a.total);
}

/** 今月の商品別売上ランキング */
export function productRanking(
  records: SaleRecord[],
  limit: number,
  today = new Date(),
): { product: string; category: Category; quantity: number; total: number }[] {
  const target = monthKey(toDateKey(today));
  const map = new Map<string, { product: string; category: Category; quantity: number; total: number }>();
  for (const r of records) {
    if (monthKey(r.date) !== target) continue;
    const entry = map.get(r.product) ?? { product: r.product, category: r.category, quantity: 0, total: 0 };
    entry.quantity += r.quantity;
    entry.total += recordTotal(r);
    map.set(r.product, entry);
  }
  return [...map.values()].sort((a, b) => b.total - a.total).slice(0, limit);
}

export interface Kpis {
  todayTotal: number;
  thisMonthTotal: number;
  lastMonthTotal: number;
  /** 前月比（今月/前月、前月ゼロなら null） */
  momRatio: number | null;
  avgDaily30: number;
}

export function computeKpis(records: SaleRecord[], today = new Date()): Kpis {
  const todayKey = toDateKey(today);
  const thisMonth = monthKey(todayKey);
  const lastMonthDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  const lastMonth = `${lastMonthDate.getFullYear()}-${String(lastMonthDate.getMonth() + 1).padStart(2, '0')}`;

  let todayTotal = 0;
  let thisMonthTotal = 0;
  let lastMonthTotal = 0;
  for (const r of records) {
    const t = recordTotal(r);
    if (r.date === todayKey) todayTotal += t;
    const mk = monthKey(r.date);
    if (mk === thisMonth) thisMonthTotal += t;
    else if (mk === lastMonth) lastMonthTotal += t;
  }

  const last30 = dailySeries(records, 30, today);
  const avgDaily30 = Math.round(last30.reduce((s, p) => s + p.total, 0) / 30);

  return {
    todayTotal,
    thisMonthTotal,
    lastMonthTotal,
    momRatio: lastMonthTotal > 0 ? thisMonthTotal / lastMonthTotal : null,
    avgDaily30,
  };
}
