import { Pressable } from 'react-native';
import { Text } from './Text';

/** Chip filter: aktif = lime (primary-fixed), tidak aktif = putih. */
export function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityState={{ selected: active }}
      className={`mr-2 rounded-full px-3.5 py-1.5 ${active ? 'bg-primary-fixed' : 'bg-surface-container-lowest'}`}
    >
      <Text variant="label-md" weight={active ? 'bold' : 'semibold'} className={active ? 'text-on-primary-fixed' : 'text-on-surface-variant'}>
        {label}
      </Text>
    </Pressable>
  );
}
