# Saku-In — Smart Student Finance Assistant

Expo Router + TypeScript + NativeWind + Supabase + n8n. Satu basis kode untuk Web dan Android.

## 1. Setup

```bash
npm install
copy .env.example .env        # isi URL dan anon key Supabase
npm run web                  # atau npm start, lalu tekan "w"
```

Jalankan perintah dari folder proyek `saku-in` (folder yang berisi `package.json`).

Alias `@/` -> `src/` sudah diatur di `tsconfig.json`.

## Upload ke GitHub
Buat repository **Private** terlebih dahulu, lalu unggah source project. File yang perlu disertakan:
`app/`, `src/`, `public/`, `supabase/`, `n8n/`, file konfigurasi di root, `package.json`,
`package-lock.json`, `README.md`, dan `.env.example`.

Jangan unggah `.env`, `node_modules/`, `.expo/`, `dist/`, atau `.netlify/`. Aturan di
`.gitignore` sudah mengecualikan file lokal dan hasil build tersebut. `.env.example` hanya berisi
contoh nilai; salin menjadi `.env` lalu isi konfigurasi lokal. Rahasia n8n tetap disimpan di
Supabase Edge Function Secrets, bukan di repository.

## CAPTCHA login dan pendaftaran
1. Buat widget Cloudflare Turnstile. Tambahkan `localhost` untuk pengembangan dan hostname web produksi ke daftar hostname widget.
2. Salin **Site Key** ke `EXPO_PUBLIC_TURNSTILE_SITE_KEY` di `.env`. Untuk Android/iOS, set `EXPO_PUBLIC_TURNSTILE_HOSTNAME` ke hostname yang diizinkan widget; nilai default pengembangan adalah `localhost`.
3. Di Supabase Dashboard, buka Authentication > Bot and Abuse Protection, aktifkan CAPTCHA, pilih Cloudflare Turnstile, lalu masukkan **Secret Key**. Secret Key hanya disimpan di Supabase, jangan di `.env` atau aplikasi.
4. Restart Expo setelah mengubah `.env`.

Supabase menerapkan CAPTCHA pada endpoint autentikasi proyek, bukan hanya pada web. Karena itu login dan pendaftaran web maupun aplikasi native harus menyelesaikan Turnstile. Jangan aktifkan proteksi CAPTCHA di Supabase sebelum Site Key tersedia pada build aplikasi.

## 2. Supabase
1. Buat proyek, lalu jalankan `supabase/migrations/001_init.sql` di SQL Editor
   (tabel, RLS, fungsi `confirm_draft`, bucket privat `receipts`).
2. Authentication > Providers > Email. Matikan "Confirm email" selama pengembangan bila perlu.

## Hosting Web di Netlify
Konfigurasi build ada di `netlify.toml`: Netlify menjalankan `npm run build:web`
dan menerbitkan folder `dist`. `public/_redirects` menjaga rute Expo Router tetap bekerja
ketika halaman dibuka langsung.

1. Import repository Git di Netlify, atau jalankan build lokal dengan `npm run build:web`
   lalu deploy folder `dist` melalui Netlify. Import Git diperlukan agar Netlify membangun ulang otomatis.
2. Untuk build di Netlify, tambahkan environment variables:
   `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`,
   `EXPO_PUBLIC_TURNSTILE_SITE_KEY`, dan `EXPO_PUBLIC_TURNSTILE_HOSTNAME`.
   Variabel `EXPO_PUBLIC_*` masuk ke bundle browser; jangan masukkan secret n8n di Netlify.
3. Setelah mendapat domain `*.netlify.app`, tambahkan hostname itu ke Cloudflare Turnstile dan
   Supabase Authentication > URL Configuration (Site URL dan Redirect URLs).
4. Netlify menyediakan HTTPS, yang dibutuhkan browser untuk akses webcam. Untuk pengujian kamera,
   buka situs melalui domain HTTPS tersebut dan izinkan akses kamera di browser.

## 3. n8n: kontrak workflow
Workflow: `Webhook (file gambar)` -> `Vision AI` -> `Code (rapikan JSON)` -> `Respond to Webhook`.
Panduan node lengkap ada di `n8n/README.md`. Skema keluaran:

```json
{ "merchant": "Indomaret", "date": "2026-10-12", "total": 45500,
  "suggested_category": "Makan & Minum",
  "items": [{ "name": "Roti", "qty": 2, "price": 8000 }] }
```
Pemanggilan workflow melewati Supabase Edge Function `receipt-scan`. Simpan `N8N_WEBHOOK_URL`,
`N8N_AUTH_HEADER`, dan `N8N_API_KEY` sebagai Supabase secrets, lalu deploy fungsi:

```bash
supabase secrets set N8N_WEBHOOK_URL="https://n8n.example.com/webhook/scan-struk" N8N_AUTH_HEADER="x-api-key" N8N_API_KEY="nilai-kredensial"
supabase functions deploy receipt-scan
```

Jangan gunakan awalan `EXPO_PUBLIC_` untuk rahasia n8n. Respons divalidasi
`src/types/receipt.ts`; format yang menyimpang ditolak dengan pesan ramah. Browser hanya
menghubungi Edge Function, jadi CORS untuk Web tidak perlu dibuka pada webhook n8n.

## 4. Keamanan (wajib sebelum rilis)
Semua `EXPO_PUBLIC_*` ikut terbundel di aplikasi dan dapat dibaca pengguna. Karena itu, kunci
n8n hanya disimpan sebagai Supabase secrets dan panggilan ke webhook dilakukan oleh Edge Function.
Jika kunci pernah dimasukkan ke build publik, cabut/rotasi kunci tersebut di n8n.

## 5. Alur scan
Foto -> Storage `receipts/<uid>/...` -> n8n -> `transaction_drafts` (pending)
-> layar Review (user koreksi) -> RPC `confirm_draft` -> `transactions` (final).
Di Web, tombol kamera membuka preview langsung melalui `expo-camera` dan memulai dari kamera belakang (dapat diganti ke kamera depan); browser harus mengizinkan akses kamera dan situs harus berjalan di HTTPS atau `localhost`. Galeri tetap tersedia sebagai alternatif.

## 6. Redesain tampilan (mengikuti mockup Saku-in HTML)

Redesain tampilan hanya mengubah `app/`, `src/components/`, `tailwind.config.js`, `src/theme/`, serta util tampilan
`src/lib/ui.ts` dan `src/lib/categoryStyle.ts`. Skema, RLS, RPC, hooks, types, dan rute tetap; hardening keamanan
menambahkan `supabase/functions/receipt-scan` dan mengarahkan `src/services/n8n.service.ts` ke fungsi tersebut.
Nama rute lama (`index`, `add`, `scan`, `history`, `review/[draftId]`, `(auth)/login`, `(auth)/register`) tetap;
satu rute tampilan baru: `akun`.

| Mockup | Implementasi | Catatan data |
|---|---|---|
| `tailwind-config.js` (hijau tua, lime, teal, amber, krem) | `tailwind.config.js` | token sama, satuan px |
| Plus Jakarta Sans + Inter | `components/ui/Text.tsx` + `expo-font` | skala tipografi dari mockup |
| Header "S" + bottom nav melayang + tombol Catat | `AppHeader`, `FloatingTabBar` | slot "Anggaran" diganti "Scan" |
| `beranda.html` | `app/(tabs)/index.tsx` + `components/dashboard/*` | semua angka dari transaksi bulan ini |
| `catat.html` | `TransactionForm` + `AmountKeypad` + `CategoryGrid` | kontrak `onSubmit` tidak berubah |
| `scan.html` | `app/(tabs)/scan.tsx` (pembidik) + `review/[draftId].tsx` (hasil) | hasil AI tetap wajib direview |
| `riwayat.html` | `app/(tabs)/history.tsx` + `FilterBar` | filter periode/kategori lama tetap ada |
| `akun.html` | `app/(tabs)/akun.tsx` | nama dari metadata pendaftaran |
| Frame HP 480px (`saku.css`) | `app/_layout.tsx` | hanya di web layar lebar |

### Elemen mockup yang sengaja TIDAK dibuat (butuh data yang belum ada di database)
- **Anggaran / batas per pos** (`anggaran.html`): perlu tabel `budgets`. Belum ada, jadi tab ini tidak dibuat.
- **Transfer, dompet (GoPay/BCA/Tunai), Patungan:** enum `txn_type` hanya `income`/`expense`, dan tidak ada kolom dompet.
- **Streak, semester/jurusan, Pro, integrasi bank, PIN, ekspor, notifikasi:** tidak ada sumber datanya (lonceng hanya hiasan).
- Latar foto pada pembidik scan memakai gradien (mockup memakai gambar dari internet).
Jika ingin fitur-fitur ini, tambahkan tabelnya di migrasi baru (jangan mengubah `001_init.sql`), lalu kabari agar tampilannya disambungkan.
