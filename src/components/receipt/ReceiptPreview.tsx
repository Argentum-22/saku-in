import { ActivityIndicator, Image, View } from 'react-native';
import { useAsync } from '@/hooks/useAsync';
import { getReceiptUrl } from '@/services/receipt.service';
import { colors } from '@/theme/colors';
import { Icon } from '@/components/ui/Icon';

/** Miniatur foto struk (url bertanda tangan dari bucket privat), ukuran seperti mockup (80 x 96). */
export function ReceiptPreview({ path }: { path: string }) {
  const { data: url, loading, error } = useAsync(() => getReceiptUrl(path), [path]);
  return (
    <View className="h-24 w-20 items-center justify-center overflow-hidden rounded-xl bg-surface-container shadow-sm">
      {loading ? (
        <ActivityIndicator />
      ) : error || !url ? (
        <Icon name="broken-image" size={24} color={colors.outline} />
      ) : (
        <Image source={{ uri: url }} resizeMode="cover" className="h-full w-full" accessibilityLabel="Foto struk" />
      )}
    </View>
  );
}
