'use client';

import { useCallback, useEffect, useState } from 'react';
import { generateSeedData } from './seed';
import { SaleRecord } from './types';

const STORAGE_KEY = 'sales-dashboard:records';

function load(): SaleRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as SaleRecord[];
  } catch {
    // 壊れたデータは捨ててシードし直す
  }
  const seeded = generateSeedData();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
  return seeded;
}

function save(records: SaleRecord[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

export function useSales() {
  const [records, setRecords] = useState<SaleRecord[] | null>(null);

  useEffect(() => {
    setRecords(load());
  }, []);

  const addRecord = useCallback((record: Omit<SaleRecord, 'id'>) => {
    setRecords((prev) => {
      const next = [...(prev ?? []), { ...record, id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}` }];
      save(next);
      return next;
    });
  }, []);

  const deleteRecord = useCallback((id: string) => {
    setRecords((prev) => {
      const next = (prev ?? []).filter((r) => r.id !== id);
      save(next);
      return next;
    });
  }, []);

  const resetToSeed = useCallback(() => {
    const seeded = generateSeedData();
    save(seeded);
    setRecords(seeded);
  }, []);

  return { records, addRecord, deleteRecord, resetToSeed };
}
