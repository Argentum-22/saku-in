import { Pressable, View } from 'react-native';
import { colors } from '@/theme/colors';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '000', '0', 'back'] as const;

interface Props {
  onDigit: (d: string) => void;
  onBackspace: () => void;
}

/** Keypad angka terintegrasi (3 x 4) seperti halaman Catat pada mockup. */
export function AmountKeypad({ onDigit, onBackspace }: Props) {
  return (
    <View className="rounded-xl bg-surface-container-lowest p-2 shadow-sm">
      <View className="flex-row flex-wrap justify-between gap-y-1.5">
        {KEYS.map((k) => {
          const side = k === '000' || k === 'back';
          return (
            <Pressable
              key={k}
              accessibilityLabel={k === 'back' ? 'Hapus angka terakhir' : `Angka ${k}`}
              onPress={() => (k === 'back' ? onBackspace() : onDigit(k))}
              className={`h-11 w-[32%] items-center justify-center rounded-lg active:scale-95 ${side ? 'bg-surface-container-low' : 'bg-surface'}`}
            >
              {k === 'back' ? (
                <Icon name="backspace" size={20} color={colors.onSurface} />
              ) : k === '000' ? (
                <Text variant="label-md" className="text-secondary">000</Text>
              ) : (
                <Text variant="headline-sm">{k}</Text>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
