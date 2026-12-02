import DateTimePicker from '@react-native-community/datetimepicker';
import { createElement, type ChangeEvent } from 'react';
import { useMemo, useState } from 'react';
import { Platform, Pressable, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { CategoryGrid } from '@/components/transactions/CategoryGrid';
import { Button } from '@/components/ui/Button';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useCategories } from '@/hooks/useCategories';
import { toAppError } from '@/lib/errors';
import { isValidISODate, toISODate } from '@/lib/format';
import { colors } from '@/theme/colors';
import type { TransactionInput, TransactionType } from '@/types/transaction';

export interface TransactionFormValues {
  type: TransactionType;
  amount: string; // hanya digit
  categoryId: string | null;
  note: string;
  date: string;
}

interface Props {
  initial?: Partial<TransactionFormValues>;
  submitLabel: string;
  onSubmit: (input: TransactionInput) => Promise<void>;
  /** Tombol sekunder opsional (mis. "Buang draf" di halaman review). */
  secondary?: { label: string; onPress: () => void };
}

const QUICK = [10_000, 20_000, 50_000, 100_000];
const MAX_DIGITS = 12;
const fmt = (digits: string) => (digits ? Number(digits).toLocaleString('id-ID') : '0');

/**
 * Form transaksi gaya mockup "Catat": segmen jenis, input nominal,
 * grid kategori, catatan, tanggal. Dipakai bersama oleh pencatatan manual dan review draf AI.
 * Kontrak data ke backend TIDAK berubah: onSubmit menerima TransactionInput yang sama.
 */
export function TransactionForm({ initial, submitLabel, onSubmit, secondary }: Props) {
  const router = useRouter();
  const { categories, error: catError } = useCategories();
  const [type, setType] = useState<TransactionType>(initial?.type ?? 'expense');
  const [amount, setAmount] = useState((initial?.amount ?? '').replace(/\D/g, ''));
  const [categoryId, setCategoryId] = useState<string | null>(initial?.categoryId ?? null);
  const [note, setNote] = useState(initial?.note ?? '');
  const [date, setDate] = useState(initial?.date ?? toISODate(new Date()));
  const [errors, setErrors] = useState<{ amount?: string; date?: string }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [datePickerOpen, setDatePickerOpen] = useState(false);

  const visible = useMemo(() => {
    const filtered = categories.filter((c) => c.type === type);
    if (type !== 'income') return filtered;

    const uangSakuIndex = filtered.findIndex((c) => c.name.toLowerCase() === 'uang saku');
    const lainnyaIndex = filtered.findIndex((c) => c.name.toLowerCase() === 'lainnya');
    if (uangSakuIndex < 0 || lainnyaIndex < 0) return filtered;

    const reordered = [...filtered];
    [reordered[uangSakuIndex], reordered[lainnyaIndex]] =
      [reordered[lainnyaIndex], reordered[uangSakuIndex]];
    return reordered;
  }, [categories, type]);

  const setDigits = (next: string) => setAmount(next.replace(/^0+/, '').slice(0, MAX_DIGITS));
  const addAmount = (n: number) => setDigits(String(Number(amount || 0) + n));

  const handleType = (t: TransactionType) => {
    setType(t);
    setCategoryId(null); // kategori beda untuk pemasukan/pengeluaran
  };

  const handleSubmit = async () => {
    const value = Number(amount);
    const next: typeof errors = {};
    if (!value || value <= 0) next.amount = 'Masukkan nominal lebih dari 0.';
    if (!isValidISODate(date)) next.date = 'Gunakan format TTTT-BB-HH, contoh 2026-10-13.';
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    setSubmitError(null);
    try {
      await onSubmit({ type, amount: value, category_id: categoryId, note, occurred_on: date });
    } catch (e) {
      setSubmitError(toAppError(e).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <View className="gap-4">
      {catError ? <ErrorBanner message={catError} /> : null}
      {submitError ? <ErrorBanner message={submitError} /> : null}

      {/* Segmen jenis */}
      <View className="flex-row rounded-full bg-surface-container p-1 shadow-sm">
        {([['expense', 'Pengeluaran', 'arrow-circle-up'], ['income', 'Pemasukan', 'arrow-circle-down']] as const).map(([t, label, icon]) => {
          const on = type === t;
          return (
            <Pressable
              key={t}
              accessibilityState={{ selected: on }}
              onPress={() => handleType(t)}
              className={`flex-1 flex-row items-center justify-center gap-1 rounded-full py-2 ${on ? 'bg-surface-container-lowest shadow-sm' : ''}`}
            >
              <Icon name={icon} size={16} color={on ? colors.primary : colors.secondary} />
              <Text variant="label-md" className={on ? 'text-primary' : 'text-secondary'}>{label}</Text>
            </Pressable>
          );
        })}
      </View>

      {/* Nominal besar */}
      <View className="items-center overflow-hidden rounded-xl bg-surface-container-lowest p-4 shadow-sm">
        <View pointerEvents="none" className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-primary-fixed/30" />
        <Text variant="label-sm" className="mb-1 uppercase text-secondary">
          {type === 'expense' ? 'Jumlah Pengeluaran' : 'Jumlah Pemasukan'}
        </Text>
        <View className="my-1 flex-row items-baseline justify-center gap-1.5">
          <Text variant="headline-md" className="text-primary">Rp</Text>
          <TextInput
            value={fmt(amount)}
            onChangeText={(value) => setDigits(value.replace(/\D/g, ''))}
            keyboardType="number-pad"
            inputMode="numeric"
            maxLength={MAX_DIGITS + 3}
            accessibilityLabel={`Nominal ${fmt(amount)} rupiah`}
            placeholder="0"
            placeholderTextColor={colors.onSurface}
            className="min-w-[120px] text-center text-on-surface"
            style={{ fontFamily: 'PlusJakartaSans_700Bold', fontSize: 40, lineHeight: 48 }}
          />
        </View>
        {errors.amount ? <Text variant="body-sm" className="mt-1 text-error">{errors.amount}</Text> : null}

        <View className="mt-3 w-full flex-row flex-wrap justify-center gap-1.5">
          {QUICK.map((n) => (
            <Pressable key={n} onPress={() => addAmount(n)} className="rounded-full bg-surface-container px-2.5 py-1 active:scale-95">
              <Text variant="label-sm" className="text-on-surface-variant">+{n / 1000}rb</Text>
            </Pressable>
          ))}
          <Pressable onPress={() => setAmount('')} className="rounded-full bg-surface-variant px-2.5 py-1 active:scale-95">
            <Text variant="label-sm" className="text-on-surface">Reset</Text>
          </Pressable>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/(tabs)/scan')}
          className="mt-2 w-full flex-row items-center justify-center gap-2 rounded-lg bg-primary-fixed/30 py-2.5 active:scale-[0.98]"
        >
          <Icon name="document-scanner" size={18} color={colors.primary} />
          <Text variant="label-md" className="text-primary">Scan Struk</Text>
        </Pressable>
      </View>

      {/* Kategori */}
      <View className="gap-1.5">
        <View className="flex-row items-center justify-between px-1">
          <Text variant="label-sm" className="uppercase text-secondary">Kategori</Text>
          <Text variant="body-sm" className="text-secondary">Pilih satu (opsional)</Text>
        </View>
        <CategoryGrid categories={visible} value={categoryId} onChange={setCategoryId} />
      </View>

      {/* Catatan + tanggal */}
      <View className="gap-3 rounded-xl bg-surface-container-lowest p-3.5 shadow-sm">
        <View className="flex-row items-center gap-2.5">
          <Icon name="edit-note" size={20} color={colors.secondary} />
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="Tulis catatan (cth: Nasi Ayam Geprek)"
            placeholderTextColor={colors.outline}
            className="h-10 flex-1 rounded-lg bg-surface-container-low px-3 text-on-surface"
            style={{ fontFamily: 'Inter_400Regular', fontSize: 14 }}
          />
        </View>
        {Platform.OS === 'web' ? (
          <View className="flex-row items-center gap-2 rounded-lg bg-surface-container-low p-2">
            <Icon name="calendar-today" size={18} color={colors.secondary} />
            <View className="flex-1">
              <Text variant="label-sm" className="text-secondary">Tanggal</Text>
              {createElement('input', {
                type: 'date',
                value: date,
                'aria-label': 'Pilih tanggal',
                onChange: (event: ChangeEvent<HTMLInputElement>) => setDate(event.currentTarget.value),
                style: {
                  width: '100%',
                  border: 0,
                  outline: 0,
                  background: 'transparent',
                  color: '#191C18',
                  fontFamily: 'Inter_600SemiBold',
                  fontSize: 14,
                  fontWeight: 600,
                  padding: '2px 0 0',
                  cursor: 'pointer',
                },
              })}
            </View>
          </View>
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Pilih tanggal"
            onPress={() => setDatePickerOpen(true)}
            className="flex-row items-center gap-2 rounded-lg bg-surface-container-low p-2"
          >
            <Icon name="calendar-today" size={18} color={colors.secondary} />
            <View className="flex-1">
              <Text variant="label-sm" className="text-secondary">Tanggal</Text>
              <Text variant="body-md" weight="semibold" className="mt-0.5 text-on-surface">{date}</Text>
            </View>
            <Icon name="arrow-drop-down" size={20} color={colors.secondary} />
          </Pressable>
        )}
        {errors.date ? <Text variant="body-sm" className="text-error">{errors.date}</Text> : null}
        {datePickerOpen ? (
          <DateTimePicker
            value={isValidISODate(date) ? new Date(`${date}T12:00:00`) : new Date()}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={(event, selectedDate) => {
              if (Platform.OS !== 'ios') setDatePickerOpen(false);
              if (event.type === 'dismissed' || !selectedDate) return;
              setDate(toISODate(selectedDate));
            }}
          />
        ) : null}
      </View>

      <View className="gap-3 pt-1">
        <Button label={submitLabel} icon="check-circle" trailing={`Rp ${fmt(amount)}`} onPress={handleSubmit} loading={saving} />
        {secondary ? <Button label={secondary.label} variant="danger" onPress={secondary.onPress} disabled={saving} /> : null}
      </View>
    </View>
  );
}
