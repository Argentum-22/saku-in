import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '@/theme/colors';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';

/** Tiga pintasan di bawah kartu saldo. Rute yang dituju sama dengan rute lama. */
export function QuickActions() {
  const router = useRouter();
  const items: { label: string; icon: IconName; to: string; ink: string }[] = [
    { label: 'Catat Manual', icon: 'edit-note', to: '/(tabs)/add', ink: colors.primary },
    { label: 'Scan Struk', icon: 'document-scanner', to: '/(tabs)/scan', ink: colors.primary },
    { label: 'Riwayat', icon: 'receipt-long', to: '/(tabs)/history', ink: colors.secondary },
  ];
  return (
    <View className="-mt-2 flex-row gap-space-sm">
      {items.map((it) => (
        <Pressable
          key={it.label}
          onPress={() => router.push(it.to as never)}
          className="flex-1 flex-row items-center justify-center gap-1.5 rounded-xl bg-surface-container-lowest px-2 py-2.5 shadow-sm active:scale-95"
        >
          <Icon name={it.icon} size={18} color={it.ink} />
          <Text variant="label-md" style={{ color: it.ink }} numberOfLines={1}>{it.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}
