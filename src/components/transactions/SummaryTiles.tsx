import { View } from 'react-native';
import { formatRupiah } from '@/lib/format';
import { Text } from '@/components/ui/Text';

/** Tiga ubin Masuk / Keluar / Selisih di atas daftar Riwayat. */
export function SummaryTiles({ income, expense }: { income: number; expense: number }) {
  const net = income - expense;
  const tiles = [
    { k: 'Masuk', v: formatRupiah(income), c: 'text-primary' },
    { k: 'Keluar', v: formatRupiah(expense), c: 'text-error' },
    { k: 'Selisih', v: `${net >= 0 ? '+' : '-'}${formatRupiah(Math.abs(net))}`, c: net >= 0 ? 'text-primary' : 'text-error' },
  ];
  return (
    <View className="flex-row gap-space-sm">
      {tiles.map((t) => (
        <View key={t.k} className="flex-1 gap-1 rounded-xl bg-surface-container-lowest p-3 shadow-sm">
          <Text variant="label-sm" className="uppercase tracking-wider text-on-surface-variant">{t.k}</Text>
          <Text variant="label-lg" weight="xbold" tabnum numberOfLines={1} className={t.c}>{t.v}</Text>
        </View>
      ))}
    </View>
  );
}
