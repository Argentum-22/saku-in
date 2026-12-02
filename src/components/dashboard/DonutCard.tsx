import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { donutColors } from '@/theme/colors';
import { colors } from '@/theme/colors';
import { formatRupiah } from '@/lib/format';
import { compactRupiah } from '@/lib/ui';
import type { CategoryTotal } from '@/types/transaction';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';

const R = 38;
const C = 2 * Math.PI * R; // keliling lingkaran (~238,76)

interface Props { items: CategoryTotal[]; total: number; monthLabel: string }

/** Donut "Porsi Kategori Bulan Ini": 3 kategori terbesar + sisanya digabung jadi "Lainnya". */
export function DonutCard({ items, total, monthLabel }: Props) {
  const top = items.slice(0, 3);
  const rest = items.slice(3).reduce((a, c) => a + c.total, 0);
  const slices = rest > 0 ? [...top, { name: 'Lainnya', icon: '', total: rest }] : top;

  let acc = 0;
  const segs = slices.map((s, i) => {
    const frac = total > 0 ? s.total / total : 0;
    const seg = { ...s, frac, dash: frac * C, offset: -acc, color: donutColors[i % donutColors.length] };
    acc += frac * C;
    return seg;
  });

  return (
    <View className="gap-3 rounded-xl bg-surface-container-lowest p-4 shadow-sm">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-1.5">
          <Icon name="donut-large" size={20} color={colors.primary} />
          <Text variant="headline-sm" weight="bold" className="text-primary">Porsi Kategori</Text>
        </View>
        <Text variant="label-sm" weight="semibold" className="text-on-surface-variant">{monthLabel}</Text>
      </View>

      {segs.length === 0 ? (
        <Text variant="body-sm" className="text-on-surface-variant">
          Belum ada pengeluaran bulan ini. Catat yang pertama lewat tombol Catat.
        </Text>
      ) : (
        <View className="flex-row items-center gap-5 pt-1">
          <View className="h-24 w-24 items-center justify-center">
            <Svg width={96} height={96} viewBox="0 0 100 100" style={{ transform: [{ rotate: '-90deg' }] }}>
              <Circle cx={50} cy={50} r={R} fill="transparent" stroke="#ECE8DC" strokeWidth={12} />
              {segs.map((s) => (
                <Circle
                  key={s.name} cx={50} cy={50} r={R} fill="transparent" stroke={s.color} strokeWidth={12}
                  strokeDasharray={`${s.dash} ${C - s.dash}`} strokeDashoffset={s.offset}
                />
              ))}
            </Svg>
            <View pointerEvents="none" className="absolute inset-0 items-center justify-center">
              <Text variant="label-sm" weight="semibold" className="text-on-surface-variant">Total</Text>
              <Text variant="label-md" weight="xbold" className="leading-tight">{compactRupiah(total)}</Text>
            </View>
          </View>

          <View className="min-w-0 flex-1 gap-2">
            {segs.map((s) => (
              <View key={s.name} className="flex-row items-center justify-between gap-2">
                <View className="min-w-0 flex-1 flex-row items-center gap-2">
                  <View className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                  <Text variant="label-md" numberOfLines={1} className="flex-1">{s.name} ({Math.round(s.frac * 100)}%)</Text>
                </View>
                <Text variant="label-md" weight="bold" tabnum>{formatRupiah(s.total)}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}
