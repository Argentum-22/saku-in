import { z } from 'zod';

/**
 * Kontrak JSON yang HARUS dikembalikan workflow n8n.
 * Validasi dengan zod karena output LLM tidak pernah 100% bisa dipercaya.
 */
export const extractedReceiptSchema = z.object({
  merchant: z.string().default(''),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().default(null),
  total: z.number().nonnegative().nullable().default(null),
  suggested_category: z.string().nullable().default(null),
  items: z
    .array(z.object({ name: z.string(), qty: z.number().default(1), price: z.number().default(0) }))
    .default([]),
});

export type ExtractedReceipt = z.infer<typeof extractedReceiptSchema>;

export interface TransactionDraft {
  id: string;
  receipt_path: string;
  extracted: ExtractedReceipt;
  status: 'pending' | 'confirmed' | 'discarded';
  created_at: string;
}

/** Gambar hasil kamera/galeri, dinormalisasi agar sama di web & Android. */
export interface PickedImage {
  uri: string;
  mimeType: string;
  fileName: string;
}
