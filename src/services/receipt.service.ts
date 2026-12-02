import { supabase } from '@/lib/supabase';
import { AppError } from '@/lib/errors';
import type { PickedImage } from '@/types/receipt';

const BUCKET = 'receipts';

/** Unggah foto struk ke bucket privat. Path wajib "<userId>/..." agar lolos RLS storage. */
export async function uploadReceipt(userId: string, image: PickedImage): Promise<string> {
  try {
    const ext = image.fileName.split('.').pop()?.toLowerCase() || 'jpg';
    const path = `${userId}/${Date.now()}.${ext}`;
    const blob = await (await fetch(image.uri)).blob(); // berjalan di web & native
    const { error } = await supabase.storage.from(BUCKET).upload(path, blob, {
      contentType: image.mimeType,
      upsert: false,
    });
    if (error) throw error;
    return path;
  } catch (e) {
    throw new AppError('STORAGE', 'Gagal mengunggah foto struk.', e);
  }
}

/** URL sementara (1 jam) untuk menampilkan struk dari bucket privat. */
export async function getReceiptUrl(path: string): Promise<string> {
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, 3600);
  if (error || !data) throw new AppError('STORAGE', 'Gagal memuat foto struk.', error);
  return data.signedUrl;
}
