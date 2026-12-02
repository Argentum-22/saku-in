import { Tabs } from 'expo-router';
import { FloatingTabBar } from '@/components/ui/FloatingTabBar';

/**
 * Urutan tab menentukan posisi di bottom nav: Beranda, Scan, [Catat], Riwayat, Akun.
 * Nama rute lama (index, add, scan, history) dipertahankan; `akun` adalah tambahan.
 * Catat & Scan menyembunyikan bottom nav (layar penuh seperti mockup).
 */
export default function TabsLayout() {
  return (
    <Tabs tabBar={(props) => <FloatingTabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" options={{ title: 'Beranda' }} />
      <Tabs.Screen name="scan" options={{ title: 'Scan', tabBarStyle: { display: 'none' } }} />
      <Tabs.Screen name="add" options={{ title: 'Catat', tabBarStyle: { display: 'none' } }} />
      <Tabs.Screen name="history" options={{ title: 'Riwayat' }} />
      <Tabs.Screen name="akun" options={{ title: 'Akun' }} />
    </Tabs>
  );
}
