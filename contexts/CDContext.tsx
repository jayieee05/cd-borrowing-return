/**
 * Global state and persistence for CD inventory and borrows.
 * Persists to AsyncStorage; migrates catalog when CD_CATALOG_VERSION is bumped.
 * @module contexts/CDContext
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

import { BORROW_DAYS, CD_CATALOG_VERSION, PENALTY_PER_DAY_PHP, STORAGE_KEY } from '@/constants/cd';
import type { AppData, BorrowedRecord, CD } from '@/types';

/** Default catalog and empty borrow list; used when no stored data or after catalog migration. */
const initialData: AppData = {
  cds: [
    { id: '1', title: 'Superman', artist: 'James Gunn', totalCopies: 3, availableCopies: 2 },
    { id: '2', title: 'Moana 2', artist: 'Disney', totalCopies: 2, availableCopies: 1 },
    { id: '3', title: 'The Fantastic Four', artist: 'Marvel', totalCopies: 2, availableCopies: 2 },
    { id: '4', title: 'Minecraft', artist: 'Warner Bros.', totalCopies: 1, availableCopies: 0 },
    { id: '5', title: 'Mission: Impossible 8', artist: 'Christopher McQuarrie', totalCopies: 2, availableCopies: 2 },
    { id: '6', title: 'Thunderbolts', artist: 'Marvel', totalCopies: 2, availableCopies: 2 },
  ],
  borrowed: [],
  totalBorrowCount: 0,
  totalIncome: 0,
};

type CDContextType = {
  data: AppData;
  isLoading: boolean;
  borrowCD: (cd: CD, borrowerName: string) => { success: boolean; message: string };
  returnCD: (record: BorrowedRecord) => { penalty: number };
  resetBorrowed: () => void;
  refresh: () => Promise<void>;
};

const CDContext = createContext<CDContextType | null>(null);

/**
 * Access CD state and actions. Must be used inside CDProvider.
 * @throws {Error} When used outside CDProvider
 */
export function useCD() {
  const ctx = useContext(CDContext);
  if (!ctx) throw new Error('useCD must be used within CDProvider');
  return ctx;
}

/** Penalty in PHP for a borrow if returned today (based on due date). */
export function getPenaltyForRecord(record: BorrowedRecord): number {
  const due = new Date(record.dueDate).getTime();
  const now = new Date().getTime();
  const daysOverdue = Math.max(0, Math.ceil((now - due) / (24 * 60 * 60 * 1000)));
  return daysOverdue * PENALTY_PER_DAY_PHP;
}

/** Penalty in PHP for a borrow when returned on the given date. */
export function getPenaltyForReturn(record: BorrowedRecord, returnDate: Date): number {
  const due = new Date(record.dueDate).getTime();
  const ret = returnDate.getTime();
  const daysOverdue = Math.max(0, Math.ceil((ret - due) / (24 * 60 * 60 * 1000)));
  return daysOverdue * PENALTY_PER_DAY_PHP;
}

/** Load from AsyncStorage; migrate to new catalog if stored version is older. */
async function loadData(): Promise<AppData> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppData & { catalogVersion?: number };
      const storedVersion = typeof parsed.catalogVersion === 'number' ? parsed.catalogVersion : 1;
      const useNewCatalog = storedVersion < CD_CATALOG_VERSION;

      if (useNewCatalog) {
        /* Apply catalog migration: replace CDs, clear borrows, keep totals. */
        const next: AppData = {
          cds: initialData.cds,
          borrowed: [],
          totalBorrowCount: typeof parsed.totalBorrowCount === 'number' ? parsed.totalBorrowCount : 0,
          totalIncome: typeof parsed.totalIncome === 'number' ? parsed.totalIncome : 0,
        };
        await saveDataWithVersion(next);
        return next;
      }

      return {
        cds: parsed.cds ?? initialData.cds,
        borrowed: parsed.borrowed ?? [],
        totalBorrowCount: typeof parsed.totalBorrowCount === 'number' ? parsed.totalBorrowCount : 0,
        totalIncome: typeof parsed.totalIncome === 'number' ? parsed.totalIncome : 0,
      };
    }
  } catch {
    /* Ignore parse/storage errors; fall back to initialData. */
  }
  return initialData;
}

/** Persist state with current catalog version (used after migration). */
async function saveDataWithVersion(data: AppData): Promise<void> {
  try {
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...data, catalogVersion: CD_CATALOG_VERSION })
    );
  } catch {
    /* No-op on failure. */
  }
}

async function saveData(data: AppData): Promise<void> {
  try {
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...data, catalogVersion: CD_CATALOG_VERSION })
    );
  } catch {
    /* Avoid crashing on storage failure (e.g. quota, permission). */
  }
}

/** Provides CD state and actions to the tree; loads and persists via AsyncStorage. */
export function CDProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>(initialData);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    const loaded = await loadData();
    setData(loaded);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    refresh();
    const t = setTimeout(() => {
      /* Guard: stop loading after 3s if AsyncStorage never resolves. */
      if (!cancelled) setIsLoading(false);
    }, 3000);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [refresh]);

  const persist = useCallback((next: AppData) => {
    setData(next);
    saveData(next);
  }, []);

  const borrowCD = useCallback(
    (cd: CD, borrowerName: string): { success: boolean; message: string } => {
      if (cd.availableCopies < 1) {
        return { success: false, message: 'CD not available.' };
      }
      const borrowDate = new Date();
      const dueDate = new Date(borrowDate);
      dueDate.setDate(dueDate.getDate() + BORROW_DAYS);
      const record: BorrowedRecord = {
        id: `borrow-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        cdId: cd.id,
        cdTitle: cd.title,
        cdArtist: cd.artist,
        borrowerName: borrowerName.trim() || 'Unknown',
        borrowDate: borrowDate.toISOString(),
        dueDate: dueDate.toISOString(),
      };
      const next: AppData = {
        ...data,
        cds: data.cds.map((c) =>
          c.id === cd.id ? { ...c, availableCopies: c.availableCopies - 1 } : c
        ),
        borrowed: [...data.borrowed, record],
        totalBorrowCount: data.totalBorrowCount + 1,
        totalIncome: data.totalIncome,
      };
      persist(next);
      return { success: true, message: `${cd.title} borrowed until ${dueDate.toLocaleDateString()}.` };
    },
    [data, persist]
  );

  const returnCD = useCallback(
    (record: BorrowedRecord): { penalty: number } => {
      const returnDate = new Date();
      const penalty = getPenaltyForReturn(record, returnDate);
      const next: AppData = {
        ...data,
        cds: data.cds.map((c) =>
          c.id === record.cdId ? { ...c, availableCopies: c.availableCopies + 1 } : c
        ),
        borrowed: data.borrowed.filter((b) => b.id !== record.id),
        totalBorrowCount: data.totalBorrowCount,
        totalIncome: data.totalIncome + penalty,
      };
      persist(next);
      return { penalty };
    },
    [data, persist]
  );

  const resetBorrowed = useCallback(() => {
    const next: AppData = {
      ...data,
      cds: data.cds.map((c) => ({ ...c, availableCopies: c.totalCopies })),
      borrowed: [],
      totalBorrowCount: data.totalBorrowCount,
      totalIncome: data.totalIncome,
    };
    persist(next);
  }, [data, persist]);

  return (
    <CDContext.Provider value={{ data, isLoading, borrowCD, returnCD, resetBorrowed, refresh }}>
      {children}
    </CDContext.Provider>
  );
}
