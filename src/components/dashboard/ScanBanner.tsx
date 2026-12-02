import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '@/theme/colors';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';

export function ScanBanner() {
  const router = useRouter();
  return (
    <View className="flex-row items-center justify-between gap-3 rounded-xl bg-primary-fixed p-4 shadow-sm">
      <View className="min-w-0 flex-1 flex-row items-start gap-3">
        <View className="h-10 w-10 items-center justify-center rounded-xl bg-surface-container-lowest shadow-sm">
          <Icon name="receipt-long" size={24} color={colors.primary} />
        </View>
        <View className="min-w-0 flex-1">
          <Text variant="label-lg" weight="bold" className="leading-tight text-on-primary-fixed">
            Struk kasir numpuk? <Text variant="label-md" weight="xbold" className="text-on-primary-fixed">⚡ AI</Text>
          </Text>
          <Text variant="body-sm" className="mt-0.5 text-on-primary-fixed-variant" numberOfLines={2}>
            Pindai otomatis struk warmindo, kafe, & fotokopi lalu periksa hasilnya.
          </Text>
        </View>
      </View>
      <Pressable
        onPress={() => router.push('/(tabs)/scan')}
        className="min-h-[44px] flex-row items-center gap-1 rounded-xl bg-primary px-3.5 py-2 shadow-md active:scale-95"
      >
        <Icon name="photo-camera" size={18} color="#FFFFFF" />
        <Text variant="label-md" weight="bold" className="text-on-primary">Scan</Text>
      </Pressable>
    </View>
  );
}
