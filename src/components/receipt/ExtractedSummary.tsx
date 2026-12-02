import { View } from 'react-native';
import { ReceiptPreview } from '@/components/receipt/ReceiptPreview';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { formatRupiah } from '@/lib/format';
import { colors } from '@/theme/colors';
import type { TransactionDraft } from '@/types/receipt';

/** Ringkasan hasil baca AI di halaman Review: banner sukses, miniatur + total, toko, daftar item. */
export function ExtractedSummary({ draft }: { draft: TransactionDraft }) {
  const { merchant, total, items } = draft.extracted;
  return (
    <View className="gap-space-md">
      <View className="flex-row items-center gap-2 rounded-xl bg-primary-fixed/20 p-space-sm">
        <View className="h-8 w-8 items-center justify-center rounded-full bg-primary">
          <Icon name="verified" size={18} color="#FFFFFF" />
        </View>
        <View className="flex-1">
          <Text variant="label-md" weight="bold" className="text-primary">Berhasil Dibaca oleh AI</Text>
          <Text variant="body-sm" className="text-on-surface-variant">Periksa dan koreksi sebelum disimpan</Text>
        </View>
      </View>

      <View className="flex-row items-center gap-space-md rounded-2xl bg-surface-container-low p-space-md">
        <ReceiptPreview path={draft.receipt_path} />
        <View className="min-w-0 flex-1">
          <Text variant="label-sm" className="mb-1 uppercase text-secondary">Total Terdeteksi</Text>
          <View className="flex-row items-baseline gap-1">
            <Text variant="headline-sm" weight="bold" className="text-primary">Rp</Text>
            <Text variant="display-lg" className="text-primary" tabnum>
              {total != null ? new Intl.NumberFormat('id-ID').format(Math.round(total)) : '—'}
            </Text>
          </View>
          <Text variant="body-sm" className="text-on-surface-variant" numberOfLines={1}>
            {total != null ? 'Cocokkan dengan grand total di struk' : 'Total tidak terbaca, isi manual'}
          </Text>
        </View>
      </View>

      <View className="gap-1 rounded-2xl bg-surface-container-lowest p-space-sm shadow-sm">
        <View className="flex-row items-center gap-space-sm p-2">
          <View className="h-9 w-9 items-center justify-center rounded-xl bg-secondary-container">
            <Icon name="storefront" size={20} color="#0B4F47" />
          </View>
          <View className="min-w-0 flex-1">
            <Text variant="label-sm" className="text-secondary">Toko / Merchant</Text>
            <Text variant="label-lg" numberOfLines={1}>{merchant || 'Tidak terbaca'}</Text>
          </View>
        </View>

        {items.length > 0 ? (
          <View className="gap-1.5 rounded-xl bg-surface-container-low/60 p-2.5">
            <View className="flex-row items-center gap-1">
              <Icon name="list-alt" size={14} color={colors.secondary} />
              <Text variant="label-sm" className="text-secondary">Daftar Item Terbaca ({items.length} Produk)</Text>
            </View>
            <View className="flex-row flex-wrap gap-1.5">
              {items.map((it, i) => (
                <View key={`${it.name}-${i}`} className="flex-row items-center gap-1 rounded-lg bg-surface-container-lowest px-2 py-1 shadow-sm">
                  <Text variant="label-sm" weight="semibold">{it.name}</Text>
                  <Text variant="label-sm" className="text-secondary">x{it.qty}</Text>
                  {it.price ? <Text variant="label-sm" className="text-on-surface-variant">{formatRupiah(it.price)}</Text> : null}
                </View>
              ))}
            </View>
          </View>
        ) : null}
      </View>

      <View className="flex-row items-center gap-space-sm rounded-xl bg-secondary-fixed/40 px-space-md py-2">
        <Icon name="info-outline" size={18} color="#0B5A51" />
        <Text variant="body-sm" className="flex-1 leading-snug text-on-secondary-fixed-variant">
          Hasil bacaan AI bisa keliru. Periksa nominal, tanggal, dan kategori di bawah ini.
        </Text>
      </View>
    </View>
  );
}
