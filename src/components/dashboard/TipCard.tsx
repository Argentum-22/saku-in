import { View } from 'react-native';
import { TIPS } from '@/lib/ui';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';

export function TipCard() {
  const tip = TIPS[new Date().getDate() % TIPS.length]; // berganti tiap hari
  return (
    <View className="flex-row items-center gap-3 rounded-xl bg-surface-container p-3.5">
      <View className="h-9 w-9 items-center justify-center rounded-lg bg-tertiary-container">
        <Icon name="lightbulb" size={20} color="#FFFFFF" />
      </View>
      <View className="flex-1">
        <Text variant="label-sm" className="uppercase text-tertiary-container">Tips Mahasiswa Hari Ini</Text>
        <Text variant="body-sm" className="mt-0.5 text-on-surface-variant">{tip}</Text>
      </View>
    </View>
  );
}
