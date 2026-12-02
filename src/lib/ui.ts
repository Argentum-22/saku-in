import { formatTanggal, toISODate } from './format';

/** Nama depan dari nama lengkap / email. */
export function firstName(fullName?: string | null, email?: string | null): string {
  const n = (fullName ?? '').trim().split(/\s+/)[0];
  if (n) return n;
  return (email ?? '').split('@')[0] || 'Teman';
}

const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

/** Rentang satu bulan; offset 0 = bulan ini, -1 = bulan lalu. */
export function monthRange(offset: number, now = new Date()) {
  const first = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const last = new Date(first.getFullYear(), first.getMonth() + 1, 0);
  return { from: toISODate(first), to: toISODate(last), label: `${BULAN[first.getMonth()]} ${first.getFullYear()}` };
}

function dayDiff(iso: string, now = new Date()): number {
  const a = new Date(`${iso}T00:00:00`).getTime();
  const b = new Date(`${toISODate(now)}T00:00:00`).getTime();
  return Math.round((b - a) / 86_400_000);
}

/** "Hari ini" / "Kemarin" / "3 hari lalu" / tanggal. */
export function relativeDay(iso: string): string {
  const d = dayDiff(iso);
  if (d === 0) return 'Hari ini';
  if (d === 1) return 'Kemarin';
  if (d > 1 && d <= 6) return `${d} hari lalu`;
  return formatTanggal(iso);
}

/** Judul grup di Riwayat. */
export function dayHeader(iso: string): string {
  const d = dayDiff(iso);
  if (d === 0) return 'Hari ini';
  if (d === 1) return 'Kemarin';
  return new Date(`${iso}T00:00:00`).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' });
}

/** 138000 -> "138K", 1500000 -> "1,5Jt". */
export function compactRupiah(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace('.', ',').replace(',0', '')}Jt`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}K`;
  return String(Math.round(n));
}

/** Angka berpemisah titik tanpa "Rp" (untuk tampilan besar). */
export const plainNumber = (n: number) => new Intl.NumberFormat('id-ID').format(Math.round(n));

/** Status kesehatan keuangan bulan ini, diturunkan dari pemasukan vs pengeluaran. */
export function healthStatus(income: number, expense: number): { pct: number; text: string } {
  if (income <= 0) {
    return { pct: expense > 0 ? 100 : 0, text: expense > 0 ? 'Belum ada pemasukan tercatat bulan ini' : 'Belum ada transaksi bulan ini' };
  }
  const used = expense / income;
  const pct = Math.min(100, Math.round(used * 100));
  const left = Math.max(0, 100 - pct);
  if (used < 0.5) return { pct, text: `Status: Sangat Hemat (${left}% sisa uang)` };
  if (used < 0.8) return { pct, text: `Status: Hemat (${left}% sisa uang)` };
  if (used < 1) return { pct, text: `Status: Waspada (${left}% sisa uang)` };
  return { pct: 100, text: 'Status: Boncos, pengeluaran melebihi pemasukan' };
}

export const TIPS = [
  'Bawa botol minum sendiri ke kampus bisa hemat sampai Rp 150.000 per bulan lho! 💧',
  'Catat pengeluaran kecil juga. Jajan Rp 5.000 tiap hari = Rp 150.000 sebulan.',
  'Pisahkan uang kos dan tagihan di awal bulan supaya tidak terpakai jajan.',
  'Foto struk langsung setelah belanja, jangan ditumpuk sampai akhir pekan.',
  'Sisihkan minimal 10% uang saku begitu uang masuk, bukan menunggu sisa.',
];
