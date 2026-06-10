'use client';

import { useMemo, useState } from 'react';
import { yen } from '@/lib/aggregate';
import { PRODUCT_PRESETS, toDateKey } from '@/lib/seed';
import { useSales } from '@/lib/storage';
import { CATEGORIES, Category, recordTotal } from '@/lib/types';

export default function EntryPage() {
  const { records, addRecord, deleteRecord, resetToSeed } = useSales();

  const [date, setDate] = useState(() => toDateKey(new Date()));
  const [category, setCategory] = useState<Category>('ドリンク');
  const [product, setProduct] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [unitPrice, setUnitPrice] = useState('');
  const [message, setMessage] = useState<string | null>(null);

  const recent = useMemo(
    () =>
      records
        ? [...records].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)).slice(0, 20)
        : [],
    [records],
  );

  if (!records) {
    return <p className="py-20 text-center text-sm text-slate-500">読み込み中…</p>;
  }

  const applyPreset = (value: string) => {
    const preset = PRODUCT_PRESETS.find((p) => p.product === value);
    if (!preset) return;
    setCategory(preset.category);
    setProduct(preset.product);
    setUnitPrice(String(preset.unitPrice));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Number(quantity);
    const price = Number(unitPrice);
    if (!product.trim() || !Number.isFinite(qty) || qty <= 0 || !Number.isFinite(price) || price <= 0) {
      setMessage('商品名・数量・単価を正しく入力してください');
      return;
    }
    addRecord({ date, category, product: product.trim(), quantity: qty, unitPrice: price });
    setMessage(`登録しました：${product.trim()} × ${qty}（${yen(qty * price)}）`);
    setProduct('');
    setQuantity('1');
    setUnitPrice('');
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[380px_1fr]">
      <section className="h-fit rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold text-slate-700">売上を登録</h2>
        <form onSubmit={handleSubmit} className="space-y-3 text-sm">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">日付</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">定番商品から選ぶ（任意）</label>
            <select
              defaultValue=""
              onChange={(e) => applyPreset(e.target.value)}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2"
            >
              <option value="">-- 選択してください --</option>
              {PRODUCT_PRESETS.map((p) => (
                <option key={p.product} value={p.product}>
                  {p.product}（{yen(p.unitPrice)}）
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">カテゴリ</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">商品名</label>
            <input
              type="text"
              value={product}
              onChange={(e) => setProduct(e.target.value)}
              placeholder="例：ブレンドコーヒー"
              className="w-full rounded-md border border-slate-300 px-3 py-2"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">数量</label>
              <input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">単価（円）</label>
              <input
                type="number"
                min={1}
                value={unitPrice}
                onChange={(e) => setUnitPrice(e.target.value)}
                placeholder="450"
                className="w-full rounded-md border border-slate-300 px-3 py-2"
                required
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full rounded-md bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
          >
            登録する
          </button>
          {message && <p className="text-xs text-slate-600">{message}</p>}
        </form>
        <button
          onClick={() => {
            if (confirm('全データを削除してサンプルデータに戻します。よろしいですか？')) {
              resetToSeed();
              setMessage('サンプルデータにリセットしました');
            }
          }}
          className="mt-4 w-full rounded-md border border-slate-300 px-4 py-2 text-xs text-slate-500 hover:bg-slate-50"
        >
          サンプルデータにリセット
        </button>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold text-slate-700">
          最近の売上（直近20件 / 全{records.length.toLocaleString()}件）
        </h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-xs text-slate-500">
              <th className="py-2 pr-2 font-medium">日付</th>
              <th className="py-2 pr-2 font-medium">商品</th>
              <th className="hidden py-2 pr-2 font-medium sm:table-cell">カテゴリ</th>
              <th className="py-2 pr-2 text-right font-medium">数量</th>
              <th className="py-2 pr-2 text-right font-medium">金額</th>
              <th className="py-2" />
            </tr>
          </thead>
          <tbody>
            {recent.map((r) => (
              <tr key={r.id} className="border-b border-slate-100 last:border-0">
                <td className="whitespace-nowrap py-2 pr-2 tabular-nums text-slate-500">
                  <span className="sm:hidden">{r.date.slice(5).replace('-', '/')}</span>
                  <span className="hidden sm:inline">{r.date}</span>
                </td>
                <td className="py-2 pr-2 font-medium">{r.product}</td>
                <td className="hidden whitespace-nowrap py-2 pr-2 text-slate-500 sm:table-cell">{r.category}</td>
                <td className="py-2 pr-2 text-right tabular-nums">{r.quantity}</td>
                <td className="whitespace-nowrap py-2 pr-2 text-right tabular-nums">{yen(recordTotal(r))}</td>
                <td className="py-2 text-right">
                  <button
                    onClick={() => deleteRecord(r.id)}
                    className="whitespace-nowrap rounded px-2 py-1 text-xs text-rose-500 hover:bg-rose-50"
                  >
                    削除
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
