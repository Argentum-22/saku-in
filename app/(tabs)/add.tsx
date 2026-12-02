import { ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { TransactionForm } from '@/components/transactions/TransactionForm';
import { BackHeader } from '@/components/ui/BackHeader';
import { createTransaction } from '@/services/transaction.service';
import { useIsDesktop } from '@/hooks/useIsDesktop';

export default function AddTransactionScreen() {
  const router = useRouter();
  const isDesktop = useIsDesktop();
  return (
    <View className="flex-1 bg-surface">
      <BackHeader title="Catat" />
      <ScrollView
        contentContainerClassName="gap-4"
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
        <TransactionForm
          submitLabel="Simpan Transaksi"
          onSubmit={async (input) => {
            await createTransaction(input);
            router.replace('/(tabs)'); // Beranda memuat ulang otomatis saat difokuskan
          }}
        />
      </ScrollView>
    </View>
  );
}
