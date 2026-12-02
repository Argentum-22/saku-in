import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/theme/colors';
import { Icon } from './Icon';
import { Text } from './Text';
import { useIsDesktop } from '@/hooks/useIsDesktop';

/** Header utama: logo "S", nama app + subjudul halaman, lonceng, avatar (menuju Akun). */
export function AppHeader({ subtitle }: { subtitle: string }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const isDesktop = useIsDesktop();
  return (
    <View className="border-b border-outline-variant/50 bg-surface" style={{ paddingTop: isDesktop ? 12 : insets.top }}>
      <View
        className="h-16 flex-row items-center justify-between px-gutter"
        style={isDesktop ? { width: '100%', maxWidth: 1280, alignSelf: 'center', paddingHorizontal: 40 } : undefined}
      >
        <View className="flex-row items-center gap-space-sm">
          <View className="h-10 w-10 items-center justify-center rounded-2xl bg-primary">
            <Text variant="headline-md" className="text-primary-fixed">S</Text>
          </View>
          <View>
            <Text variant="headline-sm" weight="xbold" className="leading-tight text-primary">Saku-in</Text>
            <Text variant="label-sm" weight="semibold" className="text-on-surface-variant">{subtitle}</Text>
          </View>
        </View>
        <View className="flex-row items-center gap-space-sm">
          {/* Lonceng bersifat dekoratif: belum ada fitur notifikasi di backend. */}
          <View className="h-11 w-11 items-center justify-center rounded-2xl bg-surface-container-lowest shadow-sm">
            <Icon name="notifications-none" size={22} color={colors.primary} />
          </View>
          <Pressable
            accessibilityLabel="Buka halaman Akun"
            onPress={() => router.push('/(tabs)/akun')}
            className="h-8 w-8 items-center justify-center rounded-full border-2 border-primary-fixed bg-primary"
          >
            <Icon name="person" size={18} color={colors.primaryFixed} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}
