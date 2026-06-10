'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DailyPoint, MonthlyPoint, yen } from '@/lib/aggregate';
import { Category } from '@/lib/types';

const CATEGORY_COLORS: Record<Category, string> = {
  ドリンク: '#3b82f6',
  フード: '#f59e0b',
  デザート: '#ec4899',
  物販: '#10b981',
};

function yenTick(v: number): string {
  if (v >= 10000) return `${(v / 10000).toLocaleString('ja-JP')}万`;
  return v.toLocaleString('ja-JP');
}

export function DailySalesChart({ data }: { data: DailyPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey="label" tick={{ fontSize: 11 }} interval={4} />
        <YAxis tick={{ fontSize: 11 }} tickFormatter={yenTick} width={52} />
        <Tooltip formatter={(v) => [yen(Number(v)), '売上']} />
        <Line type="monotone" dataKey="total" stroke="#3b82f6" strokeWidth={2} dot={false} name="売上" />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function MonthlySalesChart({ data }: { data: MonthlyPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} tickFormatter={yenTick} width={52} />
        <Tooltip formatter={(v) => [yen(Number(v)), '売上']} />
        <Bar dataKey="total" fill="#6366f1" radius={[4, 4, 0, 0]} name="売上" />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function CategoryPieChart({ data }: { data: { category: Category; total: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={data}
          dataKey="total"
          nameKey="category"
          cx="50%"
          cy="50%"
          innerRadius={55}
          outerRadius={90}
          paddingAngle={2}
        >
          {data.map((d) => (
            <Cell key={d.category} fill={CATEGORY_COLORS[d.category]} />
          ))}
        </Pie>
        <Tooltip formatter={(v) => yen(Number(v))} />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}
