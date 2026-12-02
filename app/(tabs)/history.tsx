import { useMemo, useState } from 'react';
import { Alert, Platform, View } from 'react-native';
import { FilterBar, type TypeFilter } from '@/components/transactions/FilterBar';
import { MonthNav } from '@/components/transactions/MonthNav';
import { SummaryTiles } from '@/components/transactions/SummaryTiles';
import { TransactionItem } from '@/components/transactions/TransactionItem';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { Icon } from '@/components/ui/Icon';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { useCategories } from '@/hooks/useCategories';
import { useRefetchOnFocus } from '@/hooks/useRefetchOnFocus';
import { useTransactions } from '@/hooks/useTransactions';
import { toAppError } from '@/lib/errors';
import { formatRupiah, periodToRange, type Period } from '@/lib/format';
import { summarize } from '@/lib/summary';
import { dayHeader, monthRange } from '@/lib/ui';
import { deleteTransaction } from '@/services/transaction.service';
import { colors } from '@/theme/colors';
import type { Transaction } from '@/types/transaction';

const PERIOD_LABEL: Record<Exclude<Period, 'month'>, string> = { '7d': '7 hari terakhir', '30d': '30 hari terakhir', all: 'Semua waktu' };

export default function HistoryScreen() {
  const [period, setPeriod] = useState<Period>('month');
  const [offset, setOffset] = useState(0); // 0 = bulan ini, -1 = bulan lalu, dst.
  const [type, setType] = useState<TypeFilter>('all');
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState<string | undefined>();

  const { categories } = useCategories();
  const month = monthRange(offset);
  const range = period === 'month' ? { from: month.from, to: month.to } : periodToRange(period);
  // Filter ke server tetap memakai from/to/categoryId (kontrak service lama); jenis & pencarian disaring di klien.
  const { transactions, loading, error, refetch } = useTransactions({ ...range, categoryId });
  useRefetchOnFocus(refetch);

  const totals = useMemo(() => summarize(transactions), [transactions]);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter(
      (t) =>
        (type === 'all' || t.type === type) &&
        (!q || `${t.note ?? ''} ${t.category?.name ?? ''}`.toLowerCase().includes(q)),
    );
  }, [transactions, type, search]);

  const groups = useMemo(() => {
    const out: { date: string; items: Transaction[] }[] = [];
    for (const t of rows) {
      const g = out[out.length - 1];
      if (g && g.date === t.occurred_on) g.items.push(t);
      else out.push({ date: t.occurred_on, items: [t] });
    }
    return out;
  }, [rows]);

  const confirmDelete = (t: Transaction) => {
    const remove = async () => {
      try { await deleteTransaction(t.id); refetch(); }
      catch (e) { Alert.alert('Gagal menghapus', toAppError(e).message); }
    };
    if (Platform.OS === 'web') { if (window.confirm('Hapus transaksi ini?')) remove(); return; }
    Alert.alert('Hapus transaksi?', 'Tindakan ini tidak bisa dibatalkan.', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus', style: 'destructive', onPress: remove },
    ]);
  };

  return (
    <Screen subtitle="Riwayat" refreshing={loading} onRefresh={refetch}>
      {period === 'month'
        ? <MonthNav label={month.label} onPrev={() => setOffset((o) => o - 1)} onNext={() => setOffset((o) => Math.min(0, o + 1))} canNext={offset < 0} />
        : <MonthNav label={PERIOD_LABEL[period]} />}

      <View className="gap-0.5">
        <Text variant="headline-lg" className="text-primary">Riwayat Transaksi</Text>
        <Text variant="body-sm" className="text-on-surface-variant">Semua catatan pemasukan dan pengeluaran</Text>
      </View>

      <SummaryTiles income={totals.income} expense={totals.expense} />

      <FilterBar
        search={search} onSearch={setSearch}
        type={type} onType={setType}
        period={period} onPeriod={(p) => { setPeriod(p); setOffset(0); }}
        categories={categories} categoryId={categoryId} onCategory={setCategoryId}
      />

      {error ? <ErrorBanner message={error} onRetry={refetch} /> : null}

      {!loading && groups.length === 0 ? (
        <View className="items-center rounded-xl bg-surface-container-lowest p-8">
          <Icon name="receipt-long" size={40} color={colors.outlineVariant} />
          <Text variant="body-md" className="mt-1 text-center text-on-surface-variant">
            {search ? 'Tidak ada transaksi yang cocok.' : 'Tidak ada transaksi untuk filter ini.'}
          </Text>
        </View>
      ) : (
        <View className="gap-space-lg">
          {groups.map((g) => {
            const out = g.items.filter((t) => t.type === 'expense').reduce((a, t) => a + t.amount, 0);
            return (
              <View key={g.date} className="gap-2.5">
                <View className="flex-row items-center justify-between px-1">
                  <Text variant="label-sm" weight="bold" className="uppercase tracking-wider text-on-surface-variant">{dayHeader(g.date)}</Text>
                  {out > 0 ? <Text variant="label-sm" className="text-on-surface-variant" tabnum>Keluar {formatRupiah(out)}</Text> : null}
                </View>
                {g.items.map((t) => <TransactionItem key={t.id} item={t} onLongPress={confirmDelete} />)}
              </View>
            );
          })}
        </View>
      )}

      <Text variant="body-sm" className="text-center text-on-surface-variant">Tekan lama sebuah transaksi untuk menghapusnya.</Text>
    </Screen>
  );
}
