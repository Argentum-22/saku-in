import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { useRefetchOnFocus } from '@/hooks/useRefetchOnFocus';
import { useTransactions } from '@/hooks/useTransactions';
import { useAuth } from '@/providers/AuthProvider';
import { toAppError } from '@/lib/errors';
import { periodToRange } from '@/lib/format';
import { firstName } from '@/lib/ui';
import { signOut } from '@/services/auth.service';
import { colors } from '@/theme/colors';

/** Halaman Akun (rute baru, tampilan saja): memakai sesi & data transaksi yang sudah ada. */
export default function AkunScreen() {
  const { session } = useAuth();
  const range = useMemo(() => periodToRange('month'), []);
  const { transactions, refetch } = useTransactions(range);
  useRefetchOnFocus(refetch);
  const [error, setError] = useState<string | null>(null);

  const fullName = (session?.user.user_metadata?.full_name as string | undefined)?.trim();
  const email = session?.user.email ?? '';
  const display = fullName || firstName(null, email);
  const scanCount = transactions.filter((t) => t.source === 'receipt').length;

  const logout = async () => {
    setError(null);
    try { await signOut(); } // AuthGate otomatis memindahkan ke halaman Masuk
    catch (e) { setError(toAppError(e).message); }
  };

  const rows: { icon: IconName; label: string; value: string }[] = [
    { icon: 'person-outline', label: 'Nama', value: display },
    { icon: 'mail-outline', label: 'Email', value: email || '-' },
    { icon: 'lock-outline', label: 'Keamanan data', value: 'Data hanya bisa diakses akunmu' },
  ];

  return (
    <Screen subtitle="Akun">
      <View className="items-center overflow-hidden rounded-xl bg-surface-container-lowest p-space-lg shadow-sm">
        <View pointerEvents="none" className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-primary-fixed/30" />
        <View pointerEvents="none" className="absolute -bottom-8 -left-8 h-28 w-28 rounded-full bg-secondary-container/40" />
        <View className="mb-3 h-20 w-20 items-center justify-center rounded-full bg-primary shadow-md">
          <Text variant="display-lg" className="text-primary-fixed">{display.charAt(0).toUpperCase()}</Text>
        </View>
        <View className="mb-1 flex-row items-center gap-1.5">
          <Text variant="headline-md" numberOfLines={1}>{display}</Text>
          <Icon name="verified" size={20} color={colors.primary} />
        </View>
        <Text variant="body-sm" weight="medium" className="text-on-surface-variant" numberOfLines={1}>{email}</Text>
        <View className="mt-3 flex-row items-center gap-1.5 rounded-full bg-surface-container-low px-3 py-1">
          <View className="h-2 w-2 rounded-full bg-primary" />
          <Text variant="label-sm" weight="bold" className="text-primary">Saku-in Mahasiswa 🎓</Text>
        </View>
      </View>

      <View className="flex-row gap-space-sm">
        <View className="flex-1 justify-between rounded-xl bg-surface-container-lowest p-3.5 shadow-sm">
          <View className="mb-2 flex-row items-center justify-between">
            <Text variant="label-md" className="text-on-surface-variant">Transaksi Bulan Ini</Text>
            <View className="h-7 w-7 items-center justify-center rounded-lg bg-surface-container">
              <Icon name="trending-up" size={18} color={colors.primary} />
            </View>
          </View>
          <Text variant="display-lg" className="text-primary" tabnum>{transactions.length}</Text>
        </View>
        <View className="flex-1 justify-between rounded-xl bg-surface-container-lowest p-3.5 shadow-sm">
          <View className="mb-2 flex-row items-center justify-between">
            <Text variant="label-md" className="text-on-surface-variant">Scan Struk</Text>
            <View className="h-7 w-7 items-center justify-center rounded-lg bg-secondary-container">
              <Icon name="document-scanner" size={18} color={colors.secondary} />
            </View>
          </View>
          <View className="flex-row items-baseline gap-1">
            <Text variant="display-lg" tabnum>{scanCount}</Text>
            <Text variant="label-md" weight="bold" className="text-on-surface-variant">Bill</Text>
          </View>
        </View>
      </View>

      <View className="gap-2">
        <Text variant="label-sm" className="px-1 uppercase tracking-wider text-on-surface-variant">Preferensi & Akun</Text>
        <View className="overflow-hidden rounded-xl bg-surface-container-lowest shadow-sm">
          {rows.map((r, i) => (
            <View key={r.label}>
              {i > 0 ? <View className="mx-3.5 h-px bg-surface-container-low" /> : null}
              <View className="flex-row items-center gap-3 p-3.5">
                <View className="h-10 w-10 items-center justify-center rounded-xl bg-surface-container-low">
                  <Icon name={r.icon} size={22} color={colors.primary} />
                </View>
                <View className="min-w-0 flex-1">
                  <Text variant="label-lg" numberOfLines={1}>{r.label}</Text>
                  <Text variant="body-sm" className="text-on-surface-variant" numberOfLines={1}>{r.value}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      </View>

      {error ? <ErrorBanner message={error} /> : null}
      <View className="items-center gap-3 pt-2">
        <View className="w-full"><Button variant="danger" icon="logout" label="Keluar dari Akun" onPress={logout} /></View>
        <View className="items-center">
          <Text variant="body-sm" weight="medium" className="text-on-surface-variant">Saku-in v1.0.0 • Dibuat untuk Mahasiswa Indonesia 🇮🇩</Text>
          <Text variant="label-sm" weight="regular" className="mt-0.5 text-outline">Data tersimpan aman di Supabase dengan Row Level Security</Text>
        </View>
      </View>
    </Screen>
  );
}
