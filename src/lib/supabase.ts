import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';
import { env } from './env';

/**
 * Satu instance Supabase untuk seluruh aplikasi.
 * - Android: sesi disimpan di AsyncStorage.
 * - Web: supabase-js memakai localStorage bawaan browser.
 * Hanya ANON key yang dipakai di klien; keamanan data dijaga oleh RLS.
 */
export const supabase = createClient(env.supabaseUrl, env.supabaseAnonKey, {
  auth: {
    storage: Platform.OS === 'web' ? undefined : AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: Platform.OS === 'web',
  },
});
