# Portal Tugas ATI — Module UI/UX Documentation

Dokumentasi ini berisi arahan desain UI/UX untuk lima modul utama Portal Tugas ATI.

## Daftar dokumen

| No. | Dokumen | Route | Tema |
|---|---|---|---|
| 01 | [Company Profile](./01-company-profile/DESIGN.md) | `/company-profile` | Corporate / Editorial |
| 02 | [Toko Online](./02-toko-online/DESIGN.md) | `/toko-online` | Modern Commerce |
| 03 | [Inventory](./03-inventory/DESIGN.md) | `/inventory` | Enterprise Operations |
| 04 | [Library](./04-library/DESIGN.md) | `/library` | Contemporary Library |
| 05 | [Tiket](./05-tiket/DESIGN.md) | `/tiket` | Event & Ticketing |

## Prinsip integrasi

Setiap modul mempunyai karakter visual dan kebutuhan interaksi sendiri, tetapi tetap menjadi bagian dari satu ekosistem.

- Gunakan `../DESIGN.md` (design system utama di root repository) sebagai acuan typography, accessibility, responsive behavior, dan komponen dasar.
- Pertahankan shared navigation, terutama aksi **Back to Portal**.
- Modul tidak boleh mengubah route atau merusak navigasi modul lain.
- Warna aksen per modul boleh berbeda, tetapi harus tetap harmonis dengan identitas Portal Tugas ATI: Midnight Navy, Electric Blue, Cool Gray, dan white surfaces.
- Jangan membuat seluruh modul terlihat seperti dashboard yang sama.
- Semua halaman, tombol, filter, form, dan status yang ditampilkan harus memiliki fungsi yang nyata. Jangan menampilkan data atau progress palsu.

## Struktur folder yang disarankan

```text
src/
├── app/
│   ├── company-profile/
│   ├── toko-online/
│   ├── inventory/
│   ├── library/
│   └── tiket/
├── modules/
│   ├── company-profile/
│   ├── toko-online/
│   ├── inventory/
│   ├── library/
│   └── tiket/
└── components/
    └── shared/
```

Simpan dokumen tiap modul di folder modul masing-masing atau di folder `docs/` sesuai konvensi repository.
