import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, View } from 'react-native';
import { CameraView, useCameraPermissions, type CameraType } from 'expo-camera';
import { Button } from '@/components/ui/Button';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import type { PickedImage } from '@/types/receipt';
import { colors } from '@/theme/colors';

interface Props {
  onClose: () => void;
  onCapture: (image: PickedImage) => Promise<void>;
}

export function ReceiptCameraCapture({ onClose, onCapture }: Props) {
  const cameraRef = useRef<CameraView>(null);
  const switchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>('back');
  const [cameraMounted, setCameraMounted] = useState(true);
  const [switchingCamera, setSwitchingCamera] = useState(false);
  const [ready, setReady] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => () => {
    if (switchTimer.current) clearTimeout(switchTimer.current);
  }, []);

  const switchCamera = () => {
    if (switchingCamera) return;
    setError(null);
    setReady(false);
    setSwitchingCamera(true);
    setCameraMounted(false);
    setFacing((current) => current === 'front' ? 'back' : 'front');
    switchTimer.current = setTimeout(() => {
      setCameraMounted(true);
      setSwitchingCamera(false);
      switchTimer.current = null;
    }, 300);
  };

  const requestCamera = async () => {
    setError(null);
    try {
      const result = await requestPermission();
      if (!result.granted) {
        setError('Izin kamera belum diberikan. Izinkan kamera melalui pengaturan situs di browser.');
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Tidak dapat meminta izin kamera.');
    }
  };

  const capture = async () => {
    if (!cameraRef.current || !ready || capturing) return;
    setCapturing(true);
    setError(null);
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.7 });
      if (!photo.uri) throw new Error('Kamera tidak menghasilkan foto.');
      await onCapture({
        uri: photo.uri,
        mimeType: 'image/jpeg',
        fileName: `struk-${Date.now()}.jpg`,
      });
    } catch (e) {
      setError(e instanceof Error ? `Gagal mengambil foto: ${e.message}` : 'Gagal mengambil foto dari kamera.');
      setCapturing(false);
    }
  };

  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 gap-3 bg-inverse-surface p-4">
        <View className="flex-row items-center justify-between">
          <Pressable accessibilityRole="button" accessibilityLabel="Tutup kamera" onPress={onClose} className="h-11 w-11 items-center justify-center rounded-full bg-inverse-surface/80">
            <Icon name="close" size={24} color="#FFFFFF" />
          </Pressable>
          <Text variant="headline-sm" className="text-inverse-on-surface">Ambil Foto Struk</Text>
          {permission?.granted ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Ganti kamera"
              onPress={switchCamera}
              disabled={switchingCamera}
              className="h-11 w-11 items-center justify-center rounded-full bg-inverse-surface/80"
            >
              <Icon name="flip-camera-android" size={23} color="#FFFFFF" />
            </Pressable>
          ) : <View className="h-11 w-11" />}
        </View>

        {error ? <ErrorBanner message={error} /> : null}

        {permission?.granted ? (
          <View className="min-h-[280px] flex-1 overflow-hidden rounded-2xl bg-black">
            {cameraMounted ? (
              <CameraView
                key={facing}
                ref={cameraRef}
                style={StyleSheet.absoluteFill}
                facing={facing}
                mode="picture"
                onCameraReady={() => setReady(true)}
                onMountError={(event) => {
                  setReady(false);
                  setError(`Kamera tidak dapat dibuka: ${event.message}`);
                }}
              />
            ) : (
              <View style={StyleSheet.absoluteFill} className="items-center justify-center">
                <ActivityIndicator color={colors.primaryFixed} />
              </View>
            )}
            <View pointerEvents="none" style={StyleSheet.absoluteFill}>
              <View
                className="absolute rounded-2xl border-2 border-primary-fixed"
                style={{ left: '8%', right: '8%', top: '24%', bottom: '24%' }}
              />
            </View>
          </View>
        ) : (
          <View className="flex-1 items-center justify-center gap-3 rounded-2xl bg-inverse-surface/70 p-6">
            {!permission ? (
              <ActivityIndicator color={colors.primaryFixed} />
            ) : (
              <>
                <Icon name="photo-camera" size={42} color={colors.primaryFixed} />
                <Text variant="body-md" className="text-center text-inverse-on-surface">
                  Izinkan browser mengakses kamera untuk mengambil foto struk.
                </Text>
                <Button label="Izinkan Kamera" icon="photo-camera" onPress={requestCamera} />
              </>
            )}
          </View>
        )}

        <View className="items-center gap-2 pb-2">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Ambil foto"
            onPress={capture}
            disabled={!permission?.granted || !ready || capturing}
            className={`h-[68px] w-[68px] items-center justify-center rounded-full border-[5px] border-white ${!ready || capturing ? 'opacity-50' : ''}`}
          >
            {capturing ? <ActivityIndicator color="#FFFFFF" /> : <View className="h-12 w-12 rounded-full bg-white" />}
          </Pressable>
          <Text variant="body-sm" className="text-inverse-on-surface">
            {capturing ? 'Menyiapkan foto…' : ready ? 'Posisikan struk lalu tekan tombol' : 'Menunggu kamera siap'}
          </Text>
        </View>
      </View>
    </Modal>
  );
}
