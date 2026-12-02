const rupiah = new Intl.NumberFormat('id-ID', {
  style: 'currency', currency: 'IDR', maximumFractionDigits: 0,
});

export const formatRupiah = (n: number) => rupiah.format(n);

/** Date -> 'YYYY-MM-DD' berdasarkan zona waktu lokal (bukan UTC). */
export function toISODate(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export const isValidISODate = (s: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(new Date(s).getTime());

export function formatTanggal(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString('id-ID', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}

export type Period = 'month' | '7d' | '30d' | 'all';

export function periodToRange(period: Period, now = new Date()): { from?: string; to?: string } {
  const to = toISODate(now);
  if (period === 'all') return {};
  if (period === 'month') return { from: toISODate(new Date(now.getFullYear(), now.getMonth(), 1)), to };
  const days = period === '7d' ? 6 : 29;
  const start = new Date(now);
  start.setDate(now.getDate() - days);
  return { from: toISODate(start), to };
}
