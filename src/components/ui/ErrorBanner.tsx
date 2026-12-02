import { Pressable, View } from 'react-native';
import { Icon } from './Icon';
import { Text } from './Text';

export function ErrorBanner({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <View className="flex-row items-start gap-2 rounded-xl bg-error-container p-3.5">
      <Icon name="error-outline" size={20} color="#93000A" />
      <View className="flex-1">
        <Text variant="body-sm" className="text-on-error-container">{message}</Text>
        {onRetry ? (
          <Pressable onPress={onRetry} className="mt-1.5 self-start">
            <Text variant="label-md" weight="bold" className="text-on-error-container">Coba lagi</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
