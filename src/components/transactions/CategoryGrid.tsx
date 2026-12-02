import { Pressable, View } from 'react-native';
import { categoryStyle } from '@/lib/categoryStyle';
import { colors } from '@/theme/colors';
import type { Category } from '@/types/transaction';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';

interface Props {
  categories: Category[];
  value: string | null;
  onChange: (id: string | null) => void;
}

/** Grid kategori 4 kolom. Ketuk kategori aktif sekali lagi untuk mengosongkan (kategori opsional). */
export function CategoryGrid({ categories, value, onChange }: Props) {
  return (
    <View className="flex-row flex-wrap">
      {categories.map((c, i) => {
        const active = c.id === value;
        const s = categoryStyle(c.name, c.type);
        return (
          <Pressable
            key={c.id}
            accessibilityState={{ selected: active }}
            onPress={() => onChange(active ? null : c.id)}
            className={`mb-2 items-center gap-1 rounded-xl p-2 shadow-sm active:scale-95 ${active ? 'bg-primary-container' : 'bg-surface-container-lowest'}`}
            style={{ width: '22%', marginRight: i % 4 === 3 ? 0 : '4%' }}
          >
            <View className="h-10 w-10 items-center justify-center rounded-full" style={{ backgroundColor: active ? colors.primaryFixed : s.tint }}>
              <Icon name={s.icon} size={20} color={active ? colors.onPrimaryFixed : s.ink} />
            </View>
            <Text variant="label-sm" numberOfLines={2} className={`text-center leading-tight ${active ? 'text-on-primary-container' : 'text-on-surface'}`}>
              {c.name}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
