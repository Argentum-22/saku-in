import { useCallback, useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '@/providers/AuthProvider';
import { AppError, toAppError } from '@/lib/errors';
import { uploadReceipt } from '@/services/receipt.service';
import { scanReceipt } from '@/services/n8n.service';
import { createDraft } from '@/services/draft.service';
import type { PickedImage } from '@/types/receipt';

export type ScanStatus = 'idle' | 'uploading' | 'scanning' | 'error';
type Source = 'camera' | 'gallery';

async function pick(source: Source): Promise<PickedImage | null> {
  const perm = source === 'camera'
    ? await ImagePicker.requestCameraPermissionsAsync()
    : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted && perm.status !== 'undetermined') {
    throw new AppError('VALIDATION', 'Izin diperlukan. Aktifkan akses kamera/galeri di pengaturan.');
  }
  const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.7 };
  const res = source === 'camera'
    ? await ImagePicker.launchCameraAsync(opts)
    : await ImagePicker.launchImageLibraryAsync(opts);
  if (res.canceled) return null;
  const a = res.assets[0];
  return { uri: a.uri, mimeType: a.mimeType ?? 'image/jpeg', fileName: a.fileName ?? `struk-${Date.now()}.jpg` };
}

/**
 * Orkestrasi lengkap: pilih foto -> simpan ke Storage -> kirim ke n8n -> simpan sebagai DRAF.
 * Mengembalikan id draf; layar lalu mengarahkan user ke halaman review (bukan langsung simpan final).
 */
export function useReceiptScan() {
  const { userId } = useAuth();
  const [status, setStatus] = useState<ScanStatus>('idle');
  const [error, setError] = useState<string | null>(null);

  const processImage = useCallback(async (getImage: () => Promise<PickedImage | null>): Promise<string | null> => {
    setError(null);
    setStatus('idle');
    try {
      if (!userId) throw new AppError('AUTH', 'Sesi berakhir. Silakan masuk lagi.');
      const image = await getImage();
      if (!image) return null;

      setStatus('uploading');
      const path = await uploadReceipt(userId, image);

      setStatus('scanning');
      const extracted = await scanReceipt(image);

      const draft = await createDraft(path, extracted);
      setStatus('idle');
      return draft.id;
    } catch (e) {
      setError(toAppError(e).message);
      setStatus('error');
      return null;
    }
  }, [userId]);

  const scan = useCallback((source: Source) => processImage(() => pick(source)), [processImage]);
  const scanImage = useCallback((image: PickedImage) => processImage(async () => image), [processImage]);

  return { scan, scanImage, status, error, busy: status === 'uploading' || status === 'scanning' };
}
