import type { ReactNode } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { AppHeader } from './AppHeader';
import { useIsDesktop } from '@/hooks/useIsDesktop';

interface Props {
  children: ReactNode;
  /** Subjudul di header (mis. "Beranda"). Kosongkan + `bare` untuk layar tanpa header (login/daftar). */
  subtitle?: string;
  bare?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
}

/** Wrapper layar tab: header + konten bisa digulir + ruang untuk bottom nav melayang. */
export function Screen({ children, subtitle = '', bare, refreshing = false, onRefresh }: Props) {
  const isDesktop = useIsDesktop();
  return (
    <View className="flex-1 bg-surface" style={isDesktop && !bare ? { marginLeft: 248 } : undefined}>
      {bare ? null : <AppHeader subtitle={subtitle} />}
      <ScrollView
        contentContainerClassName="gap-space-lg"
        contentContainerStyle={{
          width: '100%',
          maxWidth: isDesktop ? (bare ? 560 : 1280) : undefined,
          alignSelf: 'center',
          paddingHorizontal: isDesktop ? 40 : 16,
          paddingBottom: isDesktop ? 48 : 128,
          paddingTop: isDesktop ? (bare ? 64 : 28) : 8,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} /> : undefined}
      >
        {children}
      </ScrollView>
    </View>
  );
}
