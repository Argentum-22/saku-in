import { ActivityIndicator, Pressable, View } from 'react-native';
import { colors } from '@/theme/colors';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

type Variant = 'primary' | 'secondary' | 'lime' | 'danger';

const box: Record<Variant, string> = {
  primary: 'bg-primary',
  secondary: 'bg-surface-container-high',
  lime: 'bg-primary-fixed',
  danger: 'bg-error-container',
};
const text: Record<Variant, string> = {
  primary: 'text-on-primary',
  secondary: 'text-on-surface',
  lime: 'text-on-primary-fixed',
  danger: 'text-on-error-container',
};
const ink: Record<Variant, string> = {
  primary: '#FFFFFF', secondary: colors.onSurface, lime: colors.onPrimaryFixed, danger: '#93000A',
};

interface Props {
  label: string;
  onPress: () => void;
  variant?: Variant;
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  /** Teks di sisi kanan (mis. nominal pada tombol simpan). */
  trailing?: string;
  pill?: boolean;
}

export function Button({ label, onPress, variant = 'primary', icon, loading, disabled, trailing, pill }: Props) {
  const off = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={off}
      className={`min-h-[48px] flex-row items-center px-4 py-3 shadow-sm ${pill ? 'rounded-full' : 'rounded-xl'} ${box[variant]} ${trailing ? 'justify-between' : 'justify-center'} ${off ? 'opacity-50' : 'active:scale-[0.98]'}`}
    >
      {loading ? (
        <ActivityIndicator color={ink[variant]} />
      ) : (
        <>
          <View className="flex-row items-center gap-2">
            {icon ? <Icon name={icon} size={22} color={ink[variant]} /> : null}
            <Text variant="headline-sm" className={text[variant]}>{label}</Text>
          </View>
          {trailing ? <Text variant="headline-sm" weight="bold" className={text[variant]} tabnum>{trailing}</Text> : null}
        </>
      )}
    </Pressable>
  );
}
