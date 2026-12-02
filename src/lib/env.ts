function required(name: string, value: string | undefined): string {
  if (!value) throw new Error(`Env ${name} belum diisi. Salin .env.example menjadi .env`);
  return value;
}

// Expo hanya meng-inline variabel EXPO_PUBLIC_* jika diakses secara literal.
export const env = {
  supabaseUrl: required('EXPO_PUBLIC_SUPABASE_URL', process.env.EXPO_PUBLIC_SUPABASE_URL),
  supabaseAnonKey: required('EXPO_PUBLIC_SUPABASE_ANON_KEY', process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY),
  turnstileSiteKey: process.env.EXPO_PUBLIC_TURNSTILE_SITE_KEY || '',
  turnstileHostname: process.env.EXPO_PUBLIC_TURNSTILE_HOSTNAME || 'localhost',
};
