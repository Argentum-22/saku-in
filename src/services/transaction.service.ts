import { supabase } from '@/lib/supabase';
import { AppError } from '@/lib/errors';
import type { Transaction, TransactionFilter, TransactionInput } from '@/types/transaction';

const SELECT = '*, category:categories(id, name, icon)';

export async function fetchTransactions(filter: TransactionFilter = {}): Promise<Transaction[]> {
  // RLS memastikan hanya baris milik user yang masuk; tidak perlu filter user_id manual.
  let q = supabase.from('transactions').select(SELECT)
    .order('occurred_on', { ascending: false })
    .order('created_at', { ascending: false });

  if (filter.from) q = q.gte('occurred_on', filter.from);
  if (filter.to) q = q.lte('occurred_on', filter.to);
  if (filter.categoryId) q = q.eq('category_id', filter.categoryId);
  if (filter.type) q = q.eq('type', filter.type);

  const { data, error } = await q;
  if (error) throw new AppError('DATABASE', 'Gagal memuat transaksi.', error);
  // numeric dari Postgres bisa datang sebagai string -> pastikan number
  return (data ?? []).map((t: any) => ({ ...t, amount: Number(t.amount) })) as Transaction[];
}

export async function createTransaction(input: TransactionInput): Promise<void> {
  const { error } = await supabase.from('transactions').insert({
    type: input.type,
    amount: input.amount,
    category_id: input.category_id,
    note: input.note.trim() || null,
    occurred_on: input.occurred_on,
    source: 'manual',
  });
  if (error) throw new AppError('DATABASE', 'Gagal menyimpan transaksi.', error);
}

export async function deleteTransaction(id: string): Promise<void> {
  const { error } = await supabase.from('transactions').delete().eq('id', id);
  if (error) throw new AppError('DATABASE', 'Gagal menghapus transaksi.', error);
}
