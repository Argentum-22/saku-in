import { useMemo } from 'react';
import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { BalanceCard } from '@/components/dashboard/BalanceCard';
import { DonutCard } from '@/components/dashboard/DonutCard';
import { QuickActions } from '@/components/dashboard/QuickActions';
import { ScanBanner } from '@/components/dashboard/ScanBanner';
import { TipCard } from '@/components/dashboard/TipCard';
import { TransactionItem } from '@/components/transactions/TransactionItem';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { Icon } from '@/components/ui/Icon';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { useRefetchOnFocus } from '@/hooks/useRefetchOnFocus';
import { useTransactions } from '@/hooks/useTransactions';
import { useAuth } from '@/providers/AuthProvider';
import { periodToRange } from '@/lib/format';
import { summarize } from '@/lib/summary';
import { firstName, monthRange } from '@/lib/ui';
import { colors } from '@/theme/colors';
import { useIsDesktop } from '@/hooks/useIsDesktop';

export default function DashboardScreen() {
  const router = useRouter();
  const { session } = useAuth();
  const range = useMemo(() => periodToRange('month'), []);
  const { transactions, loading, error, refetch } = useTransactions(range);
  useRefetchOnFocus(refetch);

  const summary = useMemo(() => summarize(transactions), [transactions]);
  const name = firstName(session?.user.user_metadata?.full_name, session?.user.email);
  const month = monthRange(0).label;
  const isDesktop = useIsDesktop();

  return (
    <Screen subtitle="Beranda" refreshing={loading} onRefresh={refetch}>
      <View className="pt-space-sm">
        <View className="flex-row items-center gap-space-xs">
          <Text variant="headline-lg" className="text-primary" numberOfLines={1}>Halo, {name}!</Text>
          <Text style={{ fontSize: 20 }}>👋</Text>
        </View>
        <View className="mt-0.5 flex-row items-center gap-1.5">
          <View className="rounded-full bg-secondary-fixed px-2 py-0.5">
            <Text variant="label-sm" className="text-on-secondary-fixed">Saku Mahasiswa</Text>
          </View>
          <Text variant="body-sm" className="text-on-surface-variant">{month}</Text>
        </View>
      </View>

      {error ? <ErrorBanner message={error} onRetry={refetch} /> : null}

      {isDesktop ? (
        <View className="flex-row items-start gap-6">
          <View className="min-w-0 gap-4" style={{ flex: 1.55 }}>
            <BalanceCard summary={summary} count={transactions.length} />
            <QuickActions />
          </View>
          <View className="min-w-0 flex-1 gap-4">
            <ScanBanner />
            <DonutCard items={summary.expenseByCategory} total={summary.expense} monthLabel={month} />
          </View>
        </View>
      ) : (
        <>
          <BalanceCard summary={summary} count={transactions.length} />
          <QuickActions />
          <ScanBanner />
          <DonutCard items={summary.expenseByCategory} total={summary.expense} monthLabel={month} />
        </>
      )}

      <View className="gap-3">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-1.5">
            <Icon name="history" size={20} color={colors.primary} />
            <Text variant="headline-sm" weight="bold" className="text-primary">Transaksi Terbaru</Text>
          </View>
          <Pressable onPress={() => router.push('/(tabs)/history')} className="flex-row items-center py-1">
            <Text variant="label-md" weight="bold" className="text-primary">Lihat Semua</Text>
            <Icon name="chevron-right" size={16} color={colors.primary} />
          </Pressable>
        </View>
        <View className="gap-2.5">
          {transactions.length === 0 && !loading ? (
            <View className="items-center rounded-xl bg-surface-container-lowest p-6">
              <Icon name="receipt-long" size={36} color={colors.outlineVariant} />
              <Text variant="body-md" className="mt-1 text-center text-on-surface-variant">Belum ada transaksi bulan ini.</Text>
            </View>
          ) : (
            transactions.slice(0, 5).map((t) => <TransactionItem key={t.id} item={t} />)
          )}
        </View>
      </View>

      <TipCard />
    </Screen>
  );
}
