import { supabase } from '@/lib/supabase';
import { AppError } from '@/lib/errors';
import type { ExtractedReceipt, TransactionDraft } from '@/types/receipt';
import type { TransactionInput } from '@/types/transaction';

export async function createDraft(receiptPath: string, extracted: ExtractedReceipt): Promise<TransactionDraft> {
  const { data, error } = await supabase
    .from('transaction_drafts')
    .insert({ receipt_path: receiptPath, extracted })
    .select()
    .single();
  if (error) throw new AppError('DATABASE', 'Gagal menyimpan draf transaksi.', error);
  return data as TransactionDraft;
}

export async function getDraft(id: string): Promise<TransactionDraft> {
  const { data, error } = await supabase.from('transaction_drafts').select('*').eq('id', id).single();
  if (error || !data) throw new AppError('DATABASE', 'Draf tidak ditemukan.', error);
  return data as TransactionDraft;
}

/** Konfirmasi draf lewat RPC atomik (insert transaksi + tandai draf selesai). */
export async function confirmDraft(draftId: string, input: TransactionInput): Promise<void> {
  const { error } = await supabase.rpc('confirm_draft', {
    p_draft_id: draftId,
    p_type: input.type,
    p_amount: input.amount,
    p_category_id: input.category_id,
    p_note: input.note.trim() || null,
    p_occurred_on: input.occurred_on,
  });
  if (error) throw new AppError('DATABASE', 'Gagal menyimpan transaksi dari draf.', error);
}

export async function discardDraft(id: string): Promise<void> {
  const { error } = await supabase.from('transaction_drafts').update({ status: 'discarded' }).eq('id', id);
  if (error) throw new AppError('DATABASE', 'Gagal membuang draf.', error);
}
