import { useCallback, useRef } from 'react';
import { useFocusEffect } from 'expo-router';

/**
 * Muat ulang data setiap tab kembali difokuskan (mis. setelah menyimpan transaksi),
 * sehingga Beranda/Riwayat tidak menampilkan data lama. Kunjungan pertama dilewati
 * karena data sudah dimuat saat layar dipasang.
 */
export function useRefetchOnFocus(refetch: () => void) {
  const ref = useRef(refetch);
  ref.current = refetch;
  const first = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (first.current) { first.current = false; return; }
      ref.current();
    }, []),
  );
}
