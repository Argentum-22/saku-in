import type { IconName } from '@/components/ui/Icon';
import { colors } from '@/theme/colors';
import type { TransactionType } from '@/types/transaction';

export interface CategoryStyle { icon: IconName; tint: string; ink: string }

/**
 * Ikon + warna per kategori. Kunci = nama kategori di tabel `categories` (huruf kecil).
 * Kategori baru/tak dikenal otomatis memakai gaya cadangan, jadi tidak perlu ubah database.
 */
const MAP: Record<string, CategoryStyle> = {
  'makan & minum': { icon: 'restaurant', tint: '#D4F53A4D', ink: colors.primary },
  transportasi: { icon: 'two-wheeler', tint: colors.secondaryContainer, ink: colors.secondary },
  pendidikan: { icon: 'school', tint: colors.tertiaryFixed, ink: colors.tertiary },
  'kos & tagihan': { icon: 'home', tint: colors.secondaryFixed, ink: colors.onSecondaryFixed },
  hiburan: { icon: 'sports-esports', tint: colors.surfaceContainerHigh, ink: colors.onSurfaceVariant },
  belanja: { icon: 'shopping-bag', tint: colors.surfaceContainerHigh, ink: colors.onSurfaceVariant },
  'uang saku': { icon: 'payments', tint: '#D4F53A80', ink: colors.primary },
  beasiswa: { icon: 'workspace-premium', tint: colors.tertiaryFixed, ink: colors.tertiary },
  'kerja paruh waktu': { icon: 'work', tint: colors.secondaryFixed, ink: colors.onSecondaryFixed },
};

export function categoryStyle(name?: string | null, type: TransactionType = 'expense'): CategoryStyle {
  const hit = name ? MAP[name.toLowerCase()] : undefined;
  if (hit) return hit;
  if (!name || name.toLowerCase() === 'lainnya') {
    return { icon: 'more-horiz', tint: colors.surfaceContainerHigh, ink: colors.onSurfaceVariant };
  }
  return type === 'income'
    ? { icon: 'payments', tint: colors.primaryFixed, ink: colors.primaryContainer }
    : { icon: 'label', tint: colors.surfaceContainerHigh, ink: colors.onSurfaceVariant };
}
