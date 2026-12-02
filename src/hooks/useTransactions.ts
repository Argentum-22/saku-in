import { useAsync } from './useAsync';
import { fetchTransactions } from '@/services/transaction.service';
import type { TransactionFilter } from '@/types/transaction';

export function useTransactions(filter: TransactionFilter = {}) {
  const { data, ...rest } = useAsync(
    () => fetchTransactions(filter),
    [filter.from, filter.to, filter.categoryId, filter.type],
  );
  return { transactions: data ?? [], ...rest };
}
