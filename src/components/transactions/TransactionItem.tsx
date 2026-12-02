import { Pressable, View } from 'react-native';
import { categoryStyle } from '@/lib/categoryStyle';
import { formatRupiah } from '@/lib/format';
import { relativeDay } from '@/lib/ui';
import type { Transaction } from '@/types/transaction';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';

interface Props {
  item: Transaction;
  onLongPress?: (item: Transaction) => void;
}

/** Baris transaksi gaya mockup: ikon kategori bulat, judul + lencana sumber, nominal berwarna. */
export function TransactionItem({ item, onLongPress }: Props) {
  const income = item.type === 'income';
  const style = categoryStyle(item.category?.name, item.type);
  const scanned = item.source === 'receipt';
  const sub = income ? 'Berhasil' : scanned ? 'Struk OCR' : 'Manual';

  return (
    <Pressable
      onLongPress={() => onLongPress?.(item)}
      className="flex-row items-center justify-between rounded-xl bg-surface-container-lowest p-3.5 shadow-sm active:scale-[0.99]"
    >
      <View className="min-w-0 flex-1 flex-row items-center gap-3">
        <View className="h-11 w-11 items-center justify-center rounded-full" style={{ backgroundColor: style.tint }}>
          <Icon name={style.icon} size={22} color={style.ink} />
        </View>
        <View className="min-w-0 flex-1">
          <View className="flex-row items-center gap-1.5">
            <Text variant="label-lg" weight="bold" numberOfLines={1} className="flex-shrink">
              {item.note || item.category?.name || 'Transaksi'}
            </Text>
            {scanned ? (
              <View className="rounded bg-surface-container-high px-1.5 py-0.5">
                <Text style={{ fontSize: 10 }} variant="label-sm" weight="semibold" className="text-on-surface-variant">Struk</Text>
              </View>
            ) : null}
          </View>
          <Text variant="body-sm" className="text-on-surface-variant" numberOfLines={1}>
            {item.category?.name ?? 'Tanpa kategori'} • {relativeDay(item.occurred_on)}
          </Text>
        </View>
      </View>
      <View className="items-end pl-2">
        <Text variant="headline-sm" weight="xbold" tabnum className={income ? 'text-primary' : 'text-error'}>
          {income ? '+' : '-'}{formatRupiah(item.amount)}
        </Text>
        <Text variant="label-sm" weight="semibold" className={income ? 'text-primary' : 'text-on-surface-variant'}>{sub}</Text>
      </View>
    </Pressable>
  );
}
