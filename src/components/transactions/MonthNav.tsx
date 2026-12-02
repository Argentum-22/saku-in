import { Pressable, View } from 'react-native';
import { colors } from '@/theme/colors';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';

interface Props {
  label: string;
  /** Tanpa onPrev/onNext = hanya label (periode non-bulanan). */
  onPrev?: () => void;
  onNext?: () => void;
  canNext?: boolean;
}

/** Pil navigasi bulan seperti pada mockup Riwayat/Anggaran. */
export function MonthNav({ label, onPrev, onNext, canNext = true }: Props) {
  return (
    <View className="flex-row items-center gap-1.5 self-start rounded-full bg-surface-container-lowest px-3 py-1.5 shadow-sm">
      {onPrev ? (
        <Pressable accessibilityLabel="Bulan sebelumnya" onPress={onPrev} className="h-7 w-7 items-center justify-center rounded-full active:scale-95">
          <Icon name="chevron-left" size={18} color={colors.onSurfaceVariant} />
        </Pressable>
      ) : null}
      <View className="flex-row items-center gap-1 px-1">
        <Icon name="calendar-month" size={18} color={colors.primary} />
        <Text variant="label-md" weight="semibold">{label}</Text>
      </View>
      {onNext ? (
        <Pressable
          accessibilityLabel="Bulan berikutnya"
          onPress={onNext}
          disabled={!canNext}
          className={`h-7 w-7 items-center justify-center rounded-full active:scale-95 ${canNext ? '' : 'opacity-30'}`}
        >
          <Icon name="chevron-right" size={18} color={colors.onSurfaceVariant} />
        </Pressable>
      ) : null}
    </View>
  );
}
