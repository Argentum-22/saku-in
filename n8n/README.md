# Workflow n8n: Pemindai Struk Saku-In

Satu workflow, satu endpoint. Aplikasi mengirim foto, n8n membalas JSON.

```
Webhook (POST, binary)  ->  Vision AI  ->  Code (rapikan JSON)  ->  Respond to Webhook
```

## 1. Node Webhook
- HTTP Method: `POST`, Path: `scan-struk`
- Authentication: **Header Auth** (buat credential: Name = `x-api-key`, Value = kunci rahasia Anda)
- Respond: **Using 'Respond to Webhook' Node**
- Options > **Binary Property**: `file` (field multipart dari aplikasi)
- Simpan URL Production webhook dan nilai Header Auth sebagai Supabase secrets (`N8N_WEBHOOK_URL`,
  `N8N_AUTH_HEADER`, dan `N8N_API_KEY`). Aplikasi memanggil webhook melalui Edge Function, bukan langsung.

## 2. Node Vision AI
Pakai node model yang mendukung gambar (mis. OpenAI "Analyze image", atau Google Gemini),
input = binary `file`. Prompt:

```
Ekstrak struk pada gambar. Balas HANYA JSON tanpa teks lain:
{"merchant": string, "date": "YYYY-MM-DD" atau null, "total": number atau null,
 "suggested_category": string atau null,
 "items": [{"name": string, "qty": number, "price": number}]}
Aturan: total & harga berupa angka tanpa titik pemisah ribuan (45.500 -> 45500).
Tanggal DD/MM/YYYY ubah menjadi YYYY-MM-DD.
suggested_category pilih salah satu: Makan & Minum, Transportasi, Pendidikan,
Kos & Tagihan, Hiburan, Belanja, Lainnya.
```

## 3. Node Code (Run Once for All Items, JavaScript)
Menyaring teks model menjadi objek JSON bersih (model kadang menambah ```json).
Sesuaikan nama field teks (`text` / `content`) dengan node model yang Anda pakai.

```js
const raw = String($input.first().json.text ?? $input.first().json.content ?? '');
const start = raw.indexOf('{');
const end = raw.lastIndexOf('}');
if (start === -1 || end <= start) {
  throw new Error('Model tidak mengembalikan JSON');
}
return [{ json: JSON.parse(raw.slice(start, end + 1)) }];
```

## 4. Node Respond to Webhook
- Respond With: **First Incoming Item** (mengembalikan objek JSON)
- Aplikasi juga menerima array berisi satu objek atau string JSON, lalu memvalidasi dengan zod.

## 5. Uji
1. Klik **Listen for test event** lalu kirim: `curl -H "x-api-key: KUNCI" -F "file=@struk.jpg" <TEST_URL>`
2. Aktifkan (Activate) workflow, lalu simpan **Production URL** sebagai secret `N8N_WEBHOOK_URL`
   di Supabase. Lihat langkah deploy Edge Function pada README proyek.

Catatan: konfigurasi di atas belum saya uji di instalasi n8n Anda; nama field node model
bisa berbeda antar versi dan penyedia.
