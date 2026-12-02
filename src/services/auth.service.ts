import { supabase } from '@/lib/supabase';
import { AppError } from '@/lib/errors';

export async function signUp(email: string, password: string, fullName: string, captchaToken?: string) {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: { data: { full_name: fullName.trim() }, captchaToken },
  });
  if (error) throw new AppError('AUTH', translateAuthError(error.message), error);
  return data;
}

export async function signIn(email: string, password: string, captchaToken?: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
    options: { captchaToken },
  });
  if (error) throw new AppError('AUTH', translateAuthError(error.message), error);
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw new AppError('AUTH', 'Gagal keluar. Coba lagi.', error);
}

/** Pesan error Supabase -> bahasa yang dipahami pengguna. */
function translateAuthError(msg: string): string {
  const m = msg.toLowerCase();
  if (m.includes('captcha')) return 'Verifikasi CAPTCHA gagal atau kedaluwarsa. Selesaikan kembali.';
  if (m.includes('invalid login')) return 'Email atau kata sandi salah.';
  if (m.includes('already registered')) return 'Email ini sudah terdaftar. Silakan masuk.';
  if (m.includes('password')) return 'Kata sandi minimal 6 karakter.';
  if (m.includes('email not confirmed')) return 'Email belum dikonfirmasi. Cek kotak masuk Anda.';
  return 'Autentikasi gagal. Periksa data Anda lalu coba lagi.';
}
