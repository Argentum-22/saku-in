import { ScrollView, TextInput, View } from 'react-native';
import { Chip } from '@/components/ui/Chip';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import type { Period } from '@/lib/format';
import { colors } from '@/theme/colors';
import type { Category, TransactionType } from '@/types/transaction';

export type TypeFilter = 'all' | TransactionType;

const TYPES: { value: TypeFilter; label: string }[] = [
  { value: 'all', label: 'Semua' },
  { value: 'expense', label: 'Pengeluaran' },
  { value: 'income', label: 'Pemasukan' },
];
const PERIODS: { value: Period; label: string }[] = [
  { value: 'month', label: 'Per bulan' },
  { value: '7d', label: '7 hari' },
  { value: '30d', label: '30 hari' },
  { value: 'all', label: 'Semua waktu' },
];

interface Props {
  search: string;
  onSearch: (q: string) => void;
  type: TypeFilter;
  onType: (t: TypeFilter) => void;
  period: Period;
  onPeriod: (p: Period) => void;
  categories: Category[];
  categoryId?: string;
  onCategory: (id?: string) => void;
}

/** Pencarian + chip jenis (mockup) + chip periode & kategori (fitur filter yang sudah ada). */
export function FilterBar(p: Props) {
  return (
    <View className="gap-3">
      <View className="flex-row items-center gap-2 rounded-xl bg-surface-container-lowest px-3 shadow-sm">
        <Icon name="search" size={20} color={colors.secondary} />
        <TextInput
          value={p.search}
          onChangeText={p.onSearch}
          placeholder="Cari catatan atau kategori…"
          placeholderTextColor={colors.outline}
          className="flex-1 py-3 text-on-surface"
          style={{ fontFamily: 'Inter_400Regular', fontSize: 14 }}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {TYPES.map((t) => <Chip key={t.value} label={t.label} active={p.type === t.value} onPress={() => p.onType(t.value)} />)}
      </ScrollView>

      <View className="gap-1.5">
        <Text variant="label-sm" className="px-1 uppercase tracking-wider text-on-surface-variant">Periode</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {PERIODS.map((x) => <Chip key={x.value} label={x.label} active={p.period === x.value} onPress={() => p.onPeriod(x.value)} />)}
        </ScrollView>
      </View>

      <View className="gap-1.5">
        <Text variant="label-sm" className="px-1 uppercase tracking-wider text-on-surface-variant">Kategori</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <Chip label="Semua" active={!p.categoryId} onPress={() => p.onCategory(undefined)} />
          {p.categories.map((c) => (
            <Chip
              key={c.id}
              label={`${c.name}${c.type === 'income' ? ' (masuk)' : ''}`}
              active={p.categoryId === c.id}
              onPress={() => p.onCategory(c.id)}
            />
          ))}
        </ScrollView>
      </View>
    </View>
  );
}
