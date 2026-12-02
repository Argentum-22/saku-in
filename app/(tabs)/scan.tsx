import { useState } from 'react';
import { ActivityIndicator, Platform, ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ScanViewfinder } from '@/components/receipt/ScanViewfinder';
import { ReceiptCameraCapture } from '@/components/receipt/ReceiptCameraCapture';
import { BackHeader } from '@/components/ui/BackHeader';
import { Button } from '@/components/ui/Button';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useReceiptScan } from '@/hooks/useReceiptScan';
import { colors } from '@/theme/colors';
import type { PickedImage } from '@/types/receipt';
import { useIsDesktop } from '@/hooks/useIsDesktop';

const STATUS_TEXT = {
  uploading: 'Mengunggah foto struk...',
  scanning: 'AI sedang membaca struk, tunggu sebentar...',
} as const;

const TIPS: { icon: IconName; text: string }[] = [
  { icon: 'wb-sunny', text: 'Foto di tempat terang, hindari bayangan' },
  { icon: 'crop-free', text: 'Pastikan seluruh struk masuk dalam bingkai' },
  { icon: 'straighten', text: 'Ratakan struk yang kusut agar teks terbaca' },
];

export default function ScanScreen() {
  const router = useRouter();
  const isDesktop = useIsDesktop();
  const [webCameraOpen, setWebCameraOpen] = useState(false);
  const { scan, scanImage, busy, status, error } = useReceiptScan();

  const start = async (source: 'camera' | 'gallery') => {
    const draftId = await scan(source);
    // Hasil AI TIDAK langsung final: selalu lewat halaman review (rute lama tetap sama).
    if (draftId) router.push({ pathname: '/review/[draftId]', params: { draftId } });
  };

  const startCamera = () => {
    if (Platform.OS === 'web') {
      setWebCameraOpen(true);
      return;
    }
    void start('camera');
  };

  const processWebCapture = async (image: PickedImage) => {
    setWebCameraOpen(false);
    const draftId = await scanImage(image);
    if (draftId) router.push({ pathname: '/review/[draftId]', params: { draftId } });
  };

  const statusText = busy ? STATUS_TEXT[status as keyof typeof STATUS_TEXT] : 'Siap memindai';

  return (
    <View className="flex-1 bg-inverse-surface">
      <BackHeader title="Scan Struk" dark />
      {webCameraOpen ? (
        <ReceiptCameraCapture onClose={() => setWebCameraOpen(false)} onCapture={processWebCapture} />
      ) : null}
      <ScrollView
        contentContainerStyle={isDesktop
          ? { flexGrow: 1, width: '100%', maxWidth: 1280, alignSelf: 'center', flexDirection: 'row', alignItems: 'stretch', gap: 24, padding: 32 }
          : { flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={isDesktop ? { flex: 1, minWidth: 0, overflow: 'hidden', borderRadius: 24 } : undefined}>
          <ScanViewfinder status={busy ? 'Memproses…' : 'Auto-Focus Kertas'} />
        </View>

        <View
          className={`${isDesktop ? 'min-h-[360px] rounded-2xl' : '-mt-4 z-20 min-h-[340px] rounded-t-[28px]'} flex-1 gap-space-md bg-surface-container-lowest p-space-md`}
          style={isDesktop ? { flex: 1, minWidth: 0 } : undefined}
        >
          <View className="items-center pb-0.5 pt-1"><View className="h-1.5 w-12 rounded-full bg-surface-variant" /></View>

          {error ? <ErrorBanner message={error} /> : null}

          <View className="flex-row items-center gap-2 rounded-xl bg-primary-fixed/20 p-space-sm">
            <View className="h-8 w-8 items-center justify-center rounded-full bg-primary">
              <Icon name="auto-awesome" size={18} color="#FFFFFF" />
            </View>
            <View className="flex-1">
              <Text variant="label-md" weight="bold" className="text-primary">{statusText}</Text>
              <Text variant="body-sm" className="text-on-surface-variant">Teks struk diekstraksi otomatis oleh AI</Text>
            </View>
            {busy ? <ActivityIndicator color={colors.primary} /> : null}
          </View>

          {!busy ? (
            <View className="gap-2 rounded-2xl bg-surface-container-low p-space-md">
              <Text variant="label-sm" className="uppercase tracking-wider text-secondary">Tips agar terbaca jelas</Text>
              {TIPS.map((t) => (
                <View key={t.text} className="flex-row items-center gap-2.5">
                  <Icon name={t.icon} size={18} color={colors.secondary} />
                  <Text variant="body-sm" className="flex-1 text-on-surface-variant">{t.text}</Text>
                </View>
              ))}
            </View>
          ) : null}

          <View className="flex-row items-center gap-space-sm pb-2 pt-1">
            <View className="flex-1"><Button pill variant="secondary" icon="photo-library" label="Galeri" disabled={busy} onPress={() => start('gallery')} /></View>
            <View className="flex-[2]"><Button pill icon="photo-camera" label="Ambil Foto" disabled={busy} onPress={startCamera} /></View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
