import { ActivityIndicator, ScrollView, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ExtractedSummary } from '@/components/receipt/ExtractedSummary';
import { TransactionForm, type TransactionFormValues } from '@/components/transactions/TransactionForm';
import { BackHeader } from '@/components/ui/BackHeader';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { useAsync } from '@/hooks/useAsync';
import { useCategories } from '@/hooks/useCategories';
import { confirmDraft, discardDraft, getDraft } from '@/services/draft.service';
import { useIsDesktop } from '@/hooks/useIsDesktop';

/**
 * Halaman wajib-review: user memeriksa/mengoreksi hasil n8n.
 * Baru setelah menekan "Simpan", draf diubah menjadi transaksi final (RPC confirm_draft).
 */
export default function ReviewDraftScreen() {
  const { draftId } = useLocalSearchParams<{ draftId: string }>();
  const router = useRouter();
  const isDesktop = useIsDesktop();
  const { data: draft, loading, error } = useAsync(() => getDraft(draftId), [draftId]);
  const { categories } = useCategories();

  if (loading) {
    return (
      <View className="flex-1 bg-surface">
        <BackHeader title="Periksa Hasil Scan" />
        <View className="flex-1 items-center justify-center"><ActivityIndicator color="#0A6E22" /></View>
      </View>
    );
  }
  if (error || !draft) {
    return (
      <View className="flex-1 bg-surface">
        <BackHeader title="Periksa Hasil Scan" />
        <View className="p-gutter"><ErrorBanner message={error ?? 'Draf tidak ditemukan.'} /></View>
      </View>
    );
  }

  // Cocokkan saran kategori AI dengan kategori pengeluaran milik user
  const suggested = categories.find(
    (c) => c.type === 'expense' && c.name.toLowerCase() === draft.extracted.suggested_category?.toLowerCase(),
  );

  const initial: Partial<TransactionFormValues> = {
    type: 'expense', // struk belanja = pengeluaran
    amount: draft.extracted.total != null ? String(Math.round(draft.extracted.total)) : '',
    categoryId: suggested?.id ?? null,
    note: draft.extracted.merchant,
    ...(draft.extracted.date ? { date: draft.extracted.date } : {}),
  };

  return (
    <View className="flex-1 bg-surface">
      <BackHeader title="Periksa Hasil Scan" />
      <ScrollView
        contentContainerClassName="gap-space-lg"
        contentContainerStyle={{
          width: '100%',
          maxWidth: isDesktop ? 960 : undefined,
          alignSelf: 'center',
          paddingHorizontal: isDesktop ? 40 : 16,
          paddingBottom: isDesktop ? 48 : 40,
          paddingTop: isDesktop ? 24 : 4,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <ExtractedSummary draft={draft} />
        <TransactionForm
          key={suggested?.id ?? 'no-suggestion'} // inisialisasi ulang saat kategori selesai dimuat
          initial={initial}
          submitLabel="Simpan Transaksi"
          onSubmit={async (input) => {
            await confirmDraft(draft.id, input);
            router.replace('/(tabs)');
          }}
          secondary={{
            label: 'Buang Draf',
            onPress: async () => { await discardDraft(draft.id); router.replace('/(tabs)/scan'); },
          }}
        />
      </ScrollView>
    </View>
  );
}
