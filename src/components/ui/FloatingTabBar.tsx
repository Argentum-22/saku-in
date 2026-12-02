import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/theme/colors';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';
import { useIsDesktop } from '@/hooks/useIsDesktop';
import { useAuth } from '@/providers/AuthProvider';

/** Bagian minimal dari props tab bar yang dipakai; sengaja tidak mengimpor tipe react-navigation agar tahan beda versi. */
interface TabBarProps {
  state: { index: number; routes: { key: string; name: string }[] };
  descriptors: Record<string, { options: { tabBarStyle?: unknown } }>;
}

const ITEMS: Record<string, { label: string; icon: IconName }> = {
  index: { label: 'Beranda', icon: 'home' },
  scan: { label: 'Scan', icon: 'document-scanner' },
  history: { label: 'Riwayat', icon: 'receipt-long' },
  akun: { label: 'Akun', icon: 'account-circle' },
};

/**
 * Bottom nav melayang ala mockup: pil putih, tab aktif = pil hijau tua,
 * tombol "Catat" (route `add`) menonjol di tengah dengan warna lime.
 * Disembunyikan pada layar yang memberi `tabBarStyle: { display: 'none' }` (Catat, Scan).
 */
export function FloatingTabBar({ state, descriptors }: TabBarProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const isDesktop = useIsDesktop();
  const { session } = useAuth();
  const metadataName = session?.user.user_metadata?.full_name;
  const profileName = typeof metadataName === 'string' && metadataName.trim()
    ? metadataName.trim()
    : 'Akun';
  const email = session?.user.email ?? '';
  const atIndex = email.indexOf('@');
  const wrappedEmail = atIndex > 0
    ? `${email.slice(0, atIndex)}\n${email.slice(atIndex)}`
    : email;
  const focused = descriptors[state.routes[state.index].key].options;
  if ((focused.tabBarStyle as { display?: string } | undefined)?.display === 'none') return null;

  const go = (name: string) => router.navigate((name === 'index' ? '/(tabs)' : `/(tabs)/${name}`) as never);

  if (isDesktop) {
    return (
      <View className="absolute bottom-0 left-0 top-0 w-[248px] flex-col border-r border-outline-variant/60 bg-surface-container-lowest px-5 py-8">
        <View className="mb-10 flex-row items-center gap-3 px-2">
          <View className="h-11 w-11 items-center justify-center rounded-2xl bg-primary">
            <Text variant="headline-md" className="text-primary-fixed">S</Text>
          </View>
          <Text variant="headline-sm" weight="xbold" className="text-primary">Saku-in</Text>
        </View>
        <View className="flex-1 gap-2">
          {state.routes.map((route, i) => {
            const active = state.index === i;
            const item = route.name === 'add'
              ? { label: 'Catat Transaksi', icon: 'add-circle' as IconName }
              : ITEMS[route.name];
            if (!item) return null;
            return (
              <Pressable
                key={route.key}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                onPress={() => go(route.name)}
                className={`min-h-12 flex-row items-center gap-3 rounded-xl px-3 ${active ? 'bg-primary' : 'active:bg-surface-container-low'}`}
              >
                <Icon name={item.icon} size={22} color={active ? '#EAFFE0' : colors.onSurfaceVariant} />
                <Text variant="label-md" style={{ color: active ? '#EAFFE0' : colors.onSurfaceVariant }}>{item.label}</Text>
              </Pressable>
            );
          })}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Profil ${profileName}${email ? `, ${email}` : ''}`}
          onPress={() => go('akun')}
          className="mt-4 flex-row items-center gap-3 rounded-xl border border-outline-variant/60 bg-surface-container-low p-3 active:bg-surface-container"
        >
          <View className="h-10 w-10 items-center justify-center rounded-full bg-primary">
            <Text variant="label-lg" className="text-primary-fixed">{profileName.charAt(0).toUpperCase()}</Text>
          </View>
          <View className="min-w-0 flex-1">
            <Text variant="label-md" numberOfLines={1}>{profileName}</Text>
            <Text
              variant="label-sm"
              weight="regular"
              className="text-on-surface-variant"
              numberOfLines={2}
              style={{ fontSize: 10, lineHeight: 13 }}
            >
              {wrappedEmail || 'Email tidak tersedia'}
            </Text>
          </View>
          <Icon name="chevron-right" size={18} color={colors.onSurfaceVariant} />
        </Pressable>
      </View>
    );
  }

  return (
    <View pointerEvents="box-none" className="absolute bottom-0 w-full" style={{ paddingBottom: insets.bottom }}>
      <View
        className="mx-3 mb-3 h-[72px] flex-row items-center justify-around rounded-[28px] border border-outline-variant/50 bg-surface-container-lowest px-2"
        style={{ shadowColor: '#0A3C14', shadowOpacity: 0.3, shadowRadius: 18, shadowOffset: { width: 0, height: 10 }, elevation: 10 }}
      >
        {state.routes.map((route, i) => {
          const active = state.index === i;
          if (route.name === 'add') {
            return (
              <View key={route.key} className="-top-5 items-center">
                <Pressable
                  accessibilityLabel="Catat Transaksi"
                  onPress={() => go('add')}
                  className="h-14 w-14 items-center justify-center rounded-full bg-primary-fixed active:scale-95"
                  style={{ borderWidth: 5, borderColor: '#FFFFFF', shadowColor: '#789600', shadowOpacity: 0.5, shadowRadius: 12, shadowOffset: { width: 0, height: 8 }, elevation: 8 }}
                >
                  <Icon name="add" size={30} color={colors.onPrimaryFixed} />
                </Pressable>
                <Text variant="label-sm" className="mt-1 text-primary">Catat</Text>
              </View>
            );
          }
          const item = ITEMS[route.name];
          if (!item) return null;
          const ink = active ? '#EAFFE0' : colors.onSurfaceVariant;
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              onPress={() => go(route.name)}
              className={`min-h-[44px] min-w-[56px] items-center justify-center gap-0.5 ${active ? 'rounded-full bg-primary px-3.5 py-1.5' : ''}`}
            >
              <Icon name={item.icon} size={24} color={ink} />
              <Text variant="label-sm" style={{ color: ink }}>{item.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
