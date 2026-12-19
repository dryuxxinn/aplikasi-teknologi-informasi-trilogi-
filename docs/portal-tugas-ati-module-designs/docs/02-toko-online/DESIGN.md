# 02 — Toko Online
## UI/UX Design Specification

**Route:** `/toko-online`  
**Product type:** E-commerce storefront  
**Design direction:** Modern Commerce  
**Primary objective:** Membantu pelanggan menemukan produk, memahami detailnya, memasukkan ke keranjang, dan menyelesaikan pemesanan.

---

## 1. Product Overview

Toko Online merupakan aplikasi e-commerce untuk menampilkan katalog produk dan mengelola alur pembelian.

Desain harus memprioritaskan penemuan produk, informasi harga dan stok, kejelasan biaya, serta checkout yang sederhana.

Aplikasi mempunyai dua area utama:
1. **Customer storefront** untuk pembeli.
2. **Admin area** untuk pengelolaan produk dan pesanan, jika termasuk ruang lingkup tugas.

## 2. Visual Identity

### Mood

- Modern, approachable, product-focused.
- Bersih dan visual.
- Foto produk menjadi fokus utama.
- Tidak terlalu ramai oleh banner promosi.

### Color palette

| Token | Hex | Usage |
|---|---|---|
| Commerce Navy | `#101C2C` | Heading, header, footer |
| Primary Blue | `#3478C8` | CTA dan interactive elements |
| Blue Soft | `#EAF2FC` | Soft highlight |
| Commerce Orange | `#F29A52` | Promo atau highlight terbatas |
| Background | `#F7F8FA` | Page background |
| Surface | `#FFFFFF` | Product cards |
| Text | `#17212B` | Main text |
| Muted | `#718096` | Secondary text |
| Border | `#E5E9EF` | Dividers |

Orange hanya digunakan sebagai aksen promosi. Jangan menjadikannya warna utama.

### Typography

- Geist Sans atau Inter.
- Nama produk dan harga harus mudah dipindai.
- Harga menggunakan weight semibold.
- Gunakan angka yang konsisten dan format Rupiah untuk transaksi Indonesia.

## 3. Information Architecture

### Customer

| Page | Content |
|---|---|
| Home | Search, hero promotion, categories, featured products |
| Products | Product listing, filter, sorting |
| Product Detail | Gallery, name, price, stock, description |
| Cart | Selected products, quantity, subtotal |
| Checkout | Customer data, address, order summary |
| Order Result | Order status and summary |
| My Orders | Order history |
| Profile | Customer information |

### Admin (if required)

| Page | Content |
|---|---|
| Admin Dashboard | Sales and order overview |
| Products | Product CRUD |
| Categories | Category CRUD |
| Orders | Order processing |
| Customers | Customer list |
| Reports | Sales summary |

## 4. Customer Experience & Layout

### A. Store Header

- Logo.
- Search bar yang mudah ditemukan.
- Category navigation.
- Cart icon dengan jumlah item.
- Account / login entry.
- Mobile header harus ringkas.

### B. Homepage

1. Hero promotion dengan satu pesan utama.
2. Category shortcuts.
3. Featured products.
4. New arrivals atau recommended products.
5. Promo section bila data promo tersedia.
6. Footer.

Jangan membuat carousel otomatis yang bergerak terus-menerus. Gunakan banner statis atau carousel yang dapat dikontrol pengguna.

### C. Product Listing

- Grid 4 kolom pada desktop, 2 kolom pada mobile.
- Filter kategori dan rentang harga.
- Sorting: terbaru, harga terendah, harga tertinggi.
- Search dengan empty state.
- Product card menampilkan gambar, nama, harga, dan status stok.
- Rating hanya ditampilkan jika sistem memiliki data rating.

### D. Product Detail

- Galeri foto.
- Nama dan harga.
- Deskripsi.
- Ketersediaan stok.
- Quantity selector.
- Add to Cart.
- Informasi pengiriman jika tersedia.

### E. Cart

- Daftar item.
- Ubah kuantitas.
- Hapus item.
- Subtotal.
- Ringkasan biaya.
- CTA menuju checkout.

### F. Checkout

Bagi checkout menjadi bagian yang jelas:
1. Informasi pembeli.
2. Alamat pengiriman.
3. Ringkasan produk.
4. Metode pembayaran yang benar-benar didukung.
5. Konfirmasi pesanan.

Tampilkan total akhir sebelum pengguna mengonfirmasi pembelian.

## 5. Admin UI

Jika admin termasuk dalam tugas, gunakan layout SaaS yang konsisten dengan portal:

- Sidebar navy atau neutral.
- Main workspace putih.
- Statistik seperlunya.
- Tabel produk dan pesanan.
- Filter, pagination, dan action menu.

Admin pages:
- Dashboard.
- Product Management.
- Category Management.
- Order Management.
- Customer Management.

## 6. Components

| Component | Responsibility |
|---|---|
| StoreHeader | Store navigation |
| ProductSearch | Product search |
| CategoryNavigation | Category shortcuts |
| ProductCard | Product preview |
| ProductGallery | Product images |
| QuantitySelector | Quantity control |
| AddToCartButton | Cart action |
| CartItem | Cart row |
| OrderSummary | Cost summary |
| CheckoutForm | Customer and shipping form |
| OrderStatus | Order state |
| BackToPortal | Return to Portal ATI |

## 7. Interaction & States

- Add to Cart memperbarui cart state.
- Quantity tidak boleh melebihi stok tersedia.
- Cart harus memiliki empty state.
- Form checkout mempunyai validasi.
- Tombol submit menampilkan loading state.
- Order result hanya menampilkan pesanan yang benar-benar berhasil dibuat.
- Produk habis harus memiliki status yang jelas dan tidak dapat dibeli.

## 8. Responsive Behavior

- Desktop: product grid 4 kolom.
- Tablet: 2–3 kolom sesuai lebar.
- Mobile: 2 kolom bila kartu masih terbaca; 1 kolom untuk layar sangat sempit.
- Checkout menjadi satu kolom dengan order summary yang tetap mudah diakses.
- Filter menggunakan drawer pada mobile.

## 9. Do / Don't

**Do**
- Prioritaskan foto produk.
- Buat harga dan stok mudah ditemukan.
- Sederhanakan checkout.
- Tampilkan biaya secara transparan.
- Gunakan konsistensi ukuran gambar.

**Don't**
- Jangan menampilkan rating atau jumlah terjual palsu.
- Jangan menyembunyikan biaya tambahan.
- Jangan memakai banner promosi terlalu banyak.
- Jangan membuat checkout penuh distraksi.
- Jangan menampilkan tombol beli aktif untuk produk habis.

## 10. Acceptance Criteria

- Pengguna dapat mencari dan melihat produk.
- Detail produk menampilkan harga dan stok.
- Pengguna dapat mengelola keranjang.
- Checkout memvalidasi informasi yang diperlukan.
- Status pesanan ditampilkan dengan jelas.
- Admin dapat mengelola produk dan pesanan jika fitur admin termasuk scope.
- Back to Portal menuju `/`.
