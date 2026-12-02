import { Platform } from 'react-native';
import { env } from '@/lib/env';
import { AppError, toAppError } from '@/lib/errors';
import { supabase } from '@/lib/supabase';
import { extractedReceiptSchema, type ExtractedReceipt, type PickedImage } from '@/types/receipt';

/**
 * Klien Supabase Edge Function untuk pemindaian struk.
 *
 * Alur (satu permintaan):
 *  1) POST multipart/form-data ke Edge Function (field `file` = foto struk)
 *  2) Edge Function meneruskan permintaan ke workflow n8n menggunakan kredensial server
 *  3) Respons JSON divalidasi zod -> ExtractedReceipt
 *
 * Workflow n8n harus mengembalikan JSON sesuai `extractedReceiptSchema`
 * (lihat n8n/README.md untuk konfigurasi node).
 */

const TIMEOUT_MS = 60_000;
const EDGE_FUNCTION_URL = `${env.supabaseUrl.replace(/\/+$/, '')}/functions/v1/receipt-scan`;

async function fetchWithTimeout(url: string, init: RequestInit): Promise<Response> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function getAccessToken(): Promise<string> {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw new AppError('AUTH', 'Gagal memeriksa sesi. Silakan masuk lagi.', error);
  if (!data.session) throw new AppError('AUTH', 'Sesi berakhir. Silakan masuk lagi.');

  let session = data.session;
  if (session.expires_at && session.expires_at * 1000 <= Date.now() + 30_000) {
    const refreshed = await supabase.auth.refreshSession();
    if (refreshed.error || !refreshed.data.session) {
      throw new AppError('AUTH', 'Sesi berakhir. Silakan masuk lagi.', refreshed.error);
    }
    session = refreshed.data.session;
  }
  return session.access_token;
}

/** Bentuk multipart: web butuh Blob, native cukup {uri,name,type}. */
async function buildForm(image: PickedImage): Promise<FormData> {
  const form = new FormData();
  if (Platform.OS === 'web') {
    form.append('file', await (await fetch(image.uri)).blob(), image.fileName);
  } else {
    form.append('file', { uri: image.uri, name: image.fileName, type: image.mimeType } as unknown as Blob);
  }
  return form;
}

/**
 * Normalisasi respons n8n. Bergantung pada pengaturan node "Respond to Webhook",
 * hasil bisa berupa objek, array berisi satu objek, atau string JSON.
 */
export function parseExtraction(payload: unknown): ExtractedReceipt {
  let data: unknown = Array.isArray(payload) ? payload[0] : payload;

  if (typeof data === 'string') {
    const start = data.indexOf('{');
    const end = data.lastIndexOf('}');
    if (start === -1 || end <= start) {
      throw new AppError('PARSE', 'Struk tidak terbaca. Coba foto ulang dengan pencahayaan lebih baik.');
    }
    try {
      data = JSON.parse(data.slice(start, end + 1));
    } catch (e) {
      throw new AppError('PARSE', 'Hasil pembacaan struk tidak valid. Coba foto ulang.', e);
    }
  }

  const parsed = extractedReceiptSchema.safeParse(data);
  if (!parsed.success) {
    throw new AppError('PARSE', 'Hasil pembacaan struk tidak valid. Coba foto ulang.', parsed.error);
  }
  return parsed.data;
}

/** Titik masuk publik: foto struk -> data ekstraksi (belum disimpan ke database). */
export async function scanReceipt(image: PickedImage): Promise<ExtractedReceipt> {
  try {
    const accessToken = await getAccessToken();
    const res = await fetchWithTimeout(EDGE_FUNCTION_URL, {
      method: 'POST',
      headers: {
        apikey: env.supabaseAnonKey,
        Authorization: `Bearer ${accessToken}`,
      },
      body: await buildForm(image),
    });
    if (res.status === 401 || res.status === 403) {
      throw new AppError('AUTH', 'Sesi berakhir. Silakan masuk lagi.');
    }
    if (!res.ok) throw new AppError('N8N', `Workflow n8n gagal dijalankan (${res.status}).`);

    const text = await res.text();
    if (!text.trim()) throw new AppError('N8N', 'Workflow tidak menghasilkan keluaran. Periksa konfigurasi n8n.');
    let payload: unknown = text;
    try { payload = JSON.parse(text); } catch { /* biarkan string, ditangani parseExtraction */ }
    return parseExtraction(payload);
  } catch (e) {
    if (e instanceof TypeError) { // fetch gagal total = masalah jaringan / CORS
      throw new AppError('NETWORK', 'Tidak dapat menghubungi server pemindai struk.', e);
    }
    throw toAppError(e, 'N8N');
  }
}
