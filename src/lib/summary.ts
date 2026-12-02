import type { Summary, Transaction } from '@/types/transaction';

/** Fungsi murni (mudah diuji): hitung ringkasan dari daftar transaksi. */
export function summarize(transactions: Transaction[]): Summary {
  let income = 0;
  let expense = 0;
  const byCat = new Map<string, { name: string; icon: string; total: number }>();

  for (const t of transactions) {
    if (t.type === 'income') { income += t.amount; continue; }
    expense += t.amount;
    const key = t.category?.id ?? 'none';
    const cur = byCat.get(key) ?? { name: t.category?.name ?? 'Tanpa kategori', icon: t.category?.icon ?? '🏷️', total: 0 };
    cur.total += t.amount;
    byCat.set(key, cur);
  }

  return {
    income,
    expense,
    balance: income - expense,
    expenseByCategory: [...byCat.values()].sort((a, b) => b.total - a.total),
  };
}
