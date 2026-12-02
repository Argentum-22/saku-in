import { TextInput, View, type TextInputProps } from 'react-native';
import { Text } from './Text';

interface Props extends TextInputProps {
  label: string;
  error?: string;
}

/** Kolom isian gaya mockup: label kecil kapital + isian pada latar surface-container-low. */
export function Input({ label, error, ...rest }: Props) {
  return (
    <View className="mb-4">
      <Text variant="label-sm" className="mb-1.5 uppercase text-secondary">{label}</Text>
      <TextInput
        placeholderTextColor="#7A8574"
        className={`h-12 rounded-lg bg-surface-container-low px-3 text-on-surface ${error ? 'border border-error' : ''}`}
        style={{ fontFamily: 'Inter_400Regular', fontSize: 14 }}
        {...rest}
      />
      {error ? <Text variant="body-sm" className="mt-1 text-error">{error}</Text> : null}
    </View>
  );
}
