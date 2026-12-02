import { Pressable, View, type ViewStyle } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/theme/colors';
import { Icon } from './Icon';
import { Text } from './Text';

interface Props {
  title: string;
  /** Mode gelap untuk layar scan. */
  dark?: boolean;
  onBack?: () => void;
}

/** Header halaman detail (Catat, Scan, Review): tombol kembali + judul. */
export function BackHeader({ title, dark, onBack }: Props) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const back = () => {
    if (onBack) return onBack();
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)');
  };
  const wrap: ViewStyle = { paddingTop: insets.top };
  return (
    <View className={dark ? 'bg-inverse-surface' : 'bg-surface'} style={wrap}>
      <View className="h-16 flex-row items-center justify-between px-margin">
        <View className="flex-row items-center gap-space-xs">
          <Pressable
            accessibilityLabel={dark ? 'Tutup' : 'Kembali'}
            onPress={back}
            className="-ml-2 h-11 w-11 items-center justify-center rounded-full active:bg-surface-container/40"
          >
            <Icon name={dark ? 'close' : 'arrow-back'} size={24} color={dark ? colors.inverseOnSurface : colors.onSurface} />
          </Pressable>
          {dark ? (
            <Text variant="headline-sm" className="text-inverse-on-surface">{title}</Text>
          ) : (
            <>
              <View className="h-8 w-8 items-center justify-center rounded-xl bg-primary">
                <Text variant="headline-sm" className="text-primary-fixed">S</Text>
              </View>
              <Text variant="headline-md" className="ml-1 text-primary" numberOfLines={1}>{title}</Text>
            </>
          )}
        </View>
        <View className="h-11 w-11" />
      </View>
    </View>
  );
}
