import { useMemo } from 'react';
import { useTransactions } from './useTransactions';
import { periodToRange } from '@/lib/format';
import { summarize } from '@/lib/summary';

/** Ringkasan bulan berjalan untuk Dashboard. */
export function useMonthlySummary() {
  const range = useMemo(() => periodToRange('month'), []);
  const { transactions, loading, error, refetch } = useTransactions(range);
  const summary = useMemo(() => summarize(transactions), [transactions]);
  return { summary, recent: transactions.slice(0, 5), loading, error, refetch };
}
