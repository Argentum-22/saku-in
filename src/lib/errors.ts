export type AppErrorCode =
  | 'AUTH' | 'NETWORK' | 'VALIDATION' | 'STORAGE' | 'DATABASE' | 'N8N' | 'PARSE' | 'UNKNOWN';

/** Error terstruktur: `message` aman ditampilkan ke pengguna, `cause` untuk debugging. */
export class AppError extends Error {
  constructor(public code: AppErrorCode, message: string, public cause?: unknown) {
    super(message);
    this.name = 'AppError';
  }
}

export function toAppError(err: unknown, fallbackCode: AppErrorCode = 'UNKNOWN'): AppError {
  if (err instanceof AppError) return err;
  if (err instanceof Error && err.name === 'AbortError') {
    return new AppError('NETWORK', 'Permintaan terlalu lama. Periksa koneksi lalu coba lagi.', err);
  }
  const msg = err instanceof Error ? err.message : 'Terjadi kesalahan tak terduga.';
  return new AppError(fallbackCode, msg, err);
}
