# 03 — Inventory Management
## UI/UX Design Specification

**Route:** `/inventory`  
**Product type:** Inventory management system  
**Design direction:** Enterprise Operations Dashboard  
**Primary objective:** Membantu operator memantau persediaan dan mencatat pergerakan barang secara akurat.

---

## 1. Product Overview

Inventory Management digunakan untuk mengelola data barang, kategori, supplier, stok masuk, stok keluar, dan riwayat perubahan persediaan.

Berbeda dari portal utama yang bersifat editorial, modul ini harus berorientasi pada efisiensi operasional dan keterbacaan data.

Prioritas desain:
1. Informasi stok mudah ditemukan.
2. Input transaksi tidak membingungkan.
3. Perubahan stok dapat ditelusuri.
4. Risiko salah input diminimalkan.

## 2. Visual Identity

### Mood

- Professional, precise, operational.
- Dense enough for data work, but not crowded.
- Strong alignment and predictable interaction.
- Minimal decoration.

### Color palette

| Token | Hex | Usage |
|---|---|---|
| Operations Navy | `#111C2E` | Sidebar and primary text |
| Primary Blue | `#3478C8` | Primary action |
| Blue Soft | `#EAF2FC` | Active navigation |
| Canvas | `#F5F7FA` | Workspace background |
| Surface | `#FFFFFF` | Panels and tables |
| Text | `#182230` | Main text |
| Muted | `#667085` | Secondary text |
| Border | `#E4E7EC` | Dividers |
| Success | `#16865B` | Healthy stock |
| Warning | `#D58A19` | Low stock |
| Danger | `#D04444` | Out of stock |

Status warna harus selalu disertai label teks, bukan warna saja.

### Typography

- Geist Sans atau Inter.
- Geist Mono untuk SKU, kode transaksi, dan angka teknis bila diperlukan.
- Gunakan angka tabular untuk kolom kuantitas dan nilai.
- Hindari teks terlalu kecil pada tabel.

## 3. Application Shell

### Sidebar

Menu:
- Overview
- Products
- Categories
- Suppliers
- Stock In
- Stock Out
- Stock History
- Reports
- Settings (optional)

Sidebar:
- Lebar sekitar 248px pada desktop.
- Logo dan nama sistem di bagian atas.
- Active item menggunakan soft blue background.
- Ikon Lucide konsisten.
- Dapat menjadi drawer pada mobile.

### Topbar

- Breadcrumb.
- Page title atau context.
- Search jika relevan.
- User menu.
- Notification hanya jika ada fungsi nyata.

Sediakan aksi **Back to Portal** yang mudah ditemukan, misalnya di area brand/sidebar atau topbar.

## 4. Information Architecture

| Page | Main content |
|---|---|
| Overview | Stock metrics, alerts, recent movements |
| Products | Product table and CRUD |
| Product Detail | Product information and stock history |
| Categories | Category management |
| Suppliers | Supplier directory |
| Stock In | Incoming stock transaction |
| Stock Out | Outgoing stock transaction |
| Stock History | Movement ledger |
| Reports | Inventory summaries |

## 5. Dashboard Layout

### A. Page Header

- Title: Inventory Overview.
- Supporting description.
- Primary action: Record Stock In atau Add Product sesuai kebutuhan.

### B. Summary Metrics

Tampilkan metrik yang benar-benar berasal dari data:
- Total Products.
- Total Stock Units.
- Low Stock Items.
- Out of Stock Items.

Jangan menampilkan angka demo seolah-olah data produksi.

### C. Stock Alerts

- Daftar produk di bawah minimum stock.
- Produk dengan stok nol.
- Link menuju detail produk.
- Gunakan status label yang jelas.

### D. Recent Stock Movements

Tabel ringkas:
- Date.
- Transaction ID.
- Product.
- Movement Type.
- Quantity.
- Operator.

### E. Stock Overview

Gunakan visualisasi hanya bila membantu memahami distribusi stok. Hindari chart dekoratif yang tidak mendukung keputusan.

## 6. Core Workflows

### Add Product

1. Buka Products.
2. Pilih Add Product.
3. Isi nama, SKU, kategori, satuan, dan minimum stock.
4. Validasi input.
5. Simpan.
6. Tampilkan feedback.

### Stock In

1. Pilih Stock In.
2. Pilih produk.
3. Masukkan quantity.
4. Pilih supplier atau referensi jika tersedia.
5. Isi tanggal dan catatan.
6. Review transaksi.
7. Konfirmasi.
8. Perbarui stok dan movement history.

### Stock Out

1. Pilih Stock Out.
2. Pilih produk.
3. Masukkan quantity.
4. Isi alasan atau tujuan bila dibutuhkan.
5. Validasi agar quantity tidak melebihi stok.
6. Konfirmasi.
7. Perbarui stok dan movement history.

## 7. Components

| Component | Responsibility |
|---|---|
| InventorySidebar | Main navigation |
| InventoryTopbar | Breadcrumb and user actions |
| MetricCard | Stock summary |
| StockStatusBadge | Stock status |
| ProductTable | Product listing |
| ProductForm | Product CRUD |
| SupplierTable | Supplier listing |
| StockTransactionForm | Stock movement input |
| MovementTable | Stock ledger |
| FilterToolbar | Search and filters |
| ConfirmDialog | Destructive confirmation |
| BackToPortal | Return to Portal ATI |

## 8. Table Standards

- Gunakan header yang jelas.
- SKU dan transaction ID dapat menggunakan monospace.
- Angka kuantitas rata kanan.
- Action menu konsisten di ujung baris.
- Search dan filter berada dekat tabel.
- Pagination menampilkan jumlah data.
- Empty state menjelaskan cara menambahkan data.
- Loading dan error state harus tersedia.

## 9. Interaction & Validation

- SKU harus unik jika aturan sistem mensyaratkannya.
- Quantity harus berupa angka valid dan positif.
- Stock Out tidak boleh menyebabkan stok negatif.
- Penghapusan produk yang memiliki transaksi perlu aturan yang jelas.
- Transaksi stok yang sudah dikonfirmasi tidak boleh diam-diam diubah.
- Tampilkan konfirmasi sebelum aksi destruktif.
- Semua perubahan stok harus dapat ditelusuri melalui history.

## 10. Responsive Behavior

- Desktop: sidebar tetap dan tabel penuh.
- Tablet: sidebar dapat diciutkan.
- Mobile: sidebar menjadi drawer.
- Tabel dapat menggunakan horizontal scroll atau row detail.
- Form transaksi menggunakan satu kolom.

## 11. Do / Don't

**Do**
- Prioritaskan akurasi data.
- Gunakan label status yang jelas.
- Buat form transaksi singkat dan terstruktur.
- Sediakan konfirmasi untuk aksi penting.
- Pertahankan audit trail pergerakan stok.

**Don't**
- Jangan menggunakan terlalu banyak chart.
- Jangan menggunakan card statistik untuk semua data.
- Jangan membuat tabel terlalu padat.
- Jangan mengizinkan stok negatif.
- Jangan menghapus riwayat transaksi tanpa aturan.

## 12. Acceptance Criteria

- Operator dapat melihat ringkasan stok.
- Produk dan kategori dapat dikelola.
- Supplier dapat dikelola jika termasuk scope.
- Stock In dan Stock Out tervalidasi.
- Riwayat pergerakan stok dapat ditelusuri.
- Low stock dan out of stock terlihat jelas.
- Layout dapat digunakan pada desktop dan mobile.
- Back to Portal menuju `/`.
