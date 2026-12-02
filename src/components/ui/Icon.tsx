import { MaterialIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { colors } from '@/theme/colors';

export type IconName = ComponentProps<typeof MaterialIcons>['name'];

/** Ikon Material (padanan Material Symbols pada mockup). */
export function Icon({ name, size = 24, color = colors.onSurface }: { name: IconName; size?: number; color?: string }) {
  return <MaterialIcons name={name} size={size} color={color} />;
}
