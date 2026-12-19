# Portal Tugas: Aplikasi Teknologi Informasi (Sabtu)

Portal web berbasis **Next.js (App Router)** dan **Supabase (`@supabase/supabase-js`)** yang siap di-deploy ke **Vercel** untuk menampung seluruh tugas mata kuliah Aplikasi Teknologi Informasi dalam satu repository.

## Daftar Modul

| No | Modul | Route | Endpoint API | Tabel Supabase |
|----|-------|-------|--------------|----------------|
| 01 | Company Profile | `/company-profile` | `/api/company-profile` | `company_messages` |
| 02 | Toko Online | `/toko-online` | `/api/toko-online` | `shop_products`, `shop_orders`, `shop_order_items` |
| 03 | Inventory | `/inventory` | `/api/inventory` | `inv_items`, `inv_movements` |
| 04 | Library | `/library` | `/api/library` | `lib_books`, `lib_loans` |
| 05 | Tiket | `/tiket` | `/api/tiket` | `ticket_events`, `ticket_bookings` |
| 06 | Tugas Lain (Slot Kosong) | `/tugas-lain` | *(belum ditentukan)* | *(belum ada)* |

## Cara Setup Supabase & Menjalankan di Lokal

1. Buka project di [Supabase](https://supabase.com) → **Project Settings → API**, salin **Project URL** dan **API Key** (`anon` / `publishable`).
2. Salin `.env.example` menjadi `.env.local`, lalu isi kedua variabelnya:
   ```bash
   cp .env.example .env.local
   ```
3. Buka **SQL Editor** di dashboard Supabase, lalu jalankan isi file `supabase/schema.sql` untuk membuat semua tabel Tugas 1 sampai 5 sekaligus.
4. Jalankan server development:
   ```bash
   npm run dev
   ```
5. Buka `http://localhost:3000`.

## Cara Deploy ke Vercel

1. Push repository ini ke GitHub.
2. Import project di [Vercel](https://vercel.com).
3. Di **Settings → Environment Variables** Vercel, masukkan:
   * `NEXT_PUBLIC_SUPABASE_URL`
   * `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Klik **Deploy**.

## Mengubah Profil & Daftar Tugas

Edit file `src/config/tasks.ts` untuk mengisi nama/NIM mahasiswa, memperbarui status tugas (`planned`, `in-progress`, `done`), atau mengisi slot Tugas 6.
