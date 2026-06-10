'use client';

import { CategoryPieChart, DailySalesChart, MonthlySalesChart } from '@/components/Charts';
import { KpiCard } from '@/components/KpiCard';
import {
  categoryBreakdown,
  computeKpis,
  dailySeries,
  monthlySeries,
  productRanking,
  yen,
} from '@/lib/aggregate';
import { useSales } from '@/lib/storage';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="mb-3 text-sm font-semibold text-slate-700">{title}</h2>
      {children}
    </section>
  );
}

export default function DashboardPage() {
  const { records } = useSales();

  if (!records) {
    return <p className="py-20 text-center text-sm text-slate-500">読み込み中…</p>;
  }

  const kpis = computeKpis(records);
  const daily = dailySeries(records, 30);
  const monthly = monthlySeries(records, 6);
  const categories = categoryBreakdown(records);
  const ranking = productRanking(records, 5);

  const momSub =
    kpis.momRatio === null ? undefined : (
      <>
        前月比 {kpis.momRatio >= 1 ? '+' : ''}
        {((kpis.momRatio - 1) * 100).toFixed(1)}%{' '}
        <span className="inline-block">（月途中）</span>
      </>
    );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard label="今日の売上" value={yen(kpis.todayTotal)} />
        <KpiCard
          label="今月の売上"
          value={yen(kpis.thisMonthTotal)}
          sub={momSub}
          subTone={kpis.momRatio !== null && kpis.momRatio >= 1 ? 'up' : 'down'}
        />
        <KpiCard label="先月の売上" value={yen(kpis.lastMonthTotal)} />
        <KpiCard label="日平均売上（直近30日）" value={yen(kpis.avgDaily30)} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Section title="日別売上推移（直近30日）">
          <DailySalesChart data={daily} />
        </Section>
        <Section title="月別売上（直近6ヶ月）">
          <MonthlySalesChart data={monthly} />
        </Section>
        <Section title="カテゴリ別売上構成（今月）">
          {categories.length > 0 ? (
            <CategoryPieChart data={categories} />
          ) : (
            <p className="py-16 text-center text-sm text-slate-400">今月のデータがありません</p>
          )}
        </Section>
        <Section title="商品別売上ランキング（今月）">
          {ranking.length > 0 ? (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-xs text-slate-500">
                  <th className="py-2 pr-2 font-medium">#</th>
                  <th className="py-2 pr-2 font-medium">商品</th>
                  <th className="py-2 pr-2 font-medium">カテゴリ</th>
                  <th className="py-2 pr-2 text-right font-medium">数量</th>
                  <th className="py-2 text-right font-medium">売上</th>
                </tr>
              </thead>
              <tbody>
                {ranking.map((r, i) => (
                  <tr key={r.product} className="border-b border-slate-100 last:border-0">
                    <td className="py-2 pr-2 text-slate-400">{i + 1}</td>
                    <td className="py-2 pr-2 font-medium">{r.product}</td>
                    <td className="py-2 pr-2 text-slate-500">{r.category}</td>
                    <td className="py-2 pr-2 text-right tabular-nums">{r.quantity.toLocaleString()}</td>
                    <td className="py-2 text-right font-semibold tabular-nums">{yen(r.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="py-16 text-center text-sm text-slate-400">今月のデータがありません</p>
          )}
        </Section>
      </div>
    </div>
  );
}
