import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '@/theme/colors';
import { formatRupiah } from '@/lib/format';
import { healthStatus, plainNumber } from '@/lib/ui';
import type { Summary } from '@/types/transaction';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';

interface Props { summary: Summary; count: number }

/** Kartu saldo utama (gradien hijau) + status kesehatan + 3 chip ringkas. */
export function BalanceCard({ summary, count }: Props) {
  const [hidden, setHidden] = useState(false);
  const { pct, text } = healthStatus(summary.income, summary.expense);
  const negative = summary.balance < 0;
  const mask = '••••••';

  return (
    <LinearGradient
      colors={[colors.primary, colors.primaryContainer, colors.onPrimaryFixedVariant]}
      start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
      style={{ borderRadius: 24, padding: 20, overflow: 'hidden' }}
    >
      <View pointerEvents="none" className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-primary-fixed/15" />
      <View pointerEvents="none" className="absolute bottom-2 right-4 opacity-10">
        <Icon name="account-balance-wallet" size={130} color="#FFFFFF" />
      </View>

      <View className="gap-4">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-1.5">
            <Icon name="savings" size={18} color={colors.primaryFixed} />
            <Text variant="label-md" className="uppercase tracking-wide text-primary-fixed">Saldo Bulan Ini</Text>
          </View>
          <Pressable
            accessibilityLabel={hidden ? 'Tampilkan saldo' : 'Sembunyikan saldo'}
            onPress={() => setHidden((h) => !h)}
            className="h-9 w-9 items-center justify-center rounded-full bg-white/10 active:scale-90"
          >
            <Icon name={hidden ? 'visibility-off' : 'visibility'} size={20} color="#FFFFFF" />
          </Pressable>
        </View>

        <View className="flex-row items-baseline gap-1">
          <Text variant="headline-md" className="text-on-primary-container opacity-90">{negative ? '-Rp' : 'Rp'}</Text>
          <Text variant="display-lg" className={negative ? 'text-[#FFB4AB]' : 'text-white'} tabnum>
            {hidden ? mask : plainNumber(Math.abs(summary.balance))}
          </Text>
        </View>

        <View className="gap-1.5 rounded-lg bg-white/10 p-3">
          <View className="flex-row items-center justify-between">
            <Text variant="body-sm" className="text-white opacity-90">Pengeluaran Bulan Ini</Text>
            <Text variant="label-md" weight="bold" className="text-white" tabnum>{hidden ? mask : formatRupiah(summary.expense)}</Text>
          </View>
          <View className="h-1.5 w-full overflow-hidden rounded-full bg-white/20">
            <View className="h-full rounded-full bg-primary-fixed" style={{ width: `${pct}%` }} />
          </View>
          <View className="mt-0.5 flex-row items-center gap-1.5">
            <Icon name="verified" size={16} color={colors.primaryFixed} />
            <Text variant="label-sm" weight="semibold" className="flex-1 text-primary-fixed">{text}</Text>
          </View>
        </View>

        <View className="flex-row items-center gap-1.5 pt-1">
          {[
            ['Pemasukan', plainNumber(summary.income)],
            ['Pengeluaran', plainNumber(summary.expense)],
            ['Transaksi', String(count)],
          ].map(([k, v]) => (
            <View key={k} className="flex-1 items-center rounded-lg bg-white/10 px-1 py-1.5">
              <Text variant="label-sm" className="text-white opacity-80">{k}</Text>
              <Text variant="label-md" weight="bold" className="mt-0.5 text-white" tabnum>{hidden ? '•••' : v}</Text>
            </View>
          ))}
        </View>
      </View>
    </LinearGradient>
  );
}
