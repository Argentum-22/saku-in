import { supabase } from '@/lib/supabase';
import { AppError } from '@/lib/errors';
import type { Category } from '@/types/transaction';

export async function fetchCategories(): Promise<Category[]> {
  const { data, error } = await supabase.from('categories').select('id, name, type, icon').order('name');
  if (error) throw new AppError('DATABASE', 'Gagal memuat kategori.', error);
  return data as Category[];
}
