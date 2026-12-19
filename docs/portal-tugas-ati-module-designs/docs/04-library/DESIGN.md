# 04 — Library Management
## UI/UX Design Specification

**Route:** `/library`  
**Product type:** Library management system  
**Design direction:** Contemporary Library / Digital Catalog  
**Primary objective:** Memudahkan pengelolaan koleksi buku, anggota, peminjaman, dan pengembalian.

---

## 1. Product Overview

Library Management merupakan sistem untuk mengelola katalog buku dan aktivitas sirkulasi perpustakaan.

Desain harus menggabungkan pengalaman katalog yang nyaman untuk mencari buku dengan antarmuka operasional yang jelas bagi petugas perpustakaan.

Jika aplikasi menyediakan area anggota dan petugas, pisahkan navigasi serta hak aksesnya dengan jelas.

## 2. Visual Identity

### Mood

- Calm, organized, knowledgeable, contemporary.
- Terinspirasi dari digital reading platforms dan modern editorial catalogs.
- Hangat tetapi tetap profesional.
- Sampul buku menjadi elemen visual utama pada katalog.

### Color palette

| Token | Hex | Usage |
|---|---|---|
| Library Forest | `#173B35` | Primary identity |
| Deep Green | `#24564B` | Navigation and emphasis |
| Sage | `#DCE9E2` | Soft accent |
| Paper | `#F7F6F1` | Main background |
| White | `#FFFFFF` | Card surface |
| Ink | `#202A28` | Main text |
| Muted | `#71807A` | Supporting text |
| Border | `#E5E9E4` | Dividers |
| Available | `#23845B` | Available status |
| Borrowed | `#B7791F` | Borrowed status |
| Overdue | `#C24141` | Overdue status |

Gunakan forest green dan paper background sebagai identitas. Hindari tampilan yang terlalu vintage atau menyerupai perpustakaan klasik.

### Typography

- Geist Sans atau Inter.
- Judul buku dapat menggunakan weight semibold.
- Informasi penulis, ISBN, dan kategori menggunakan teks sekunder.
- Jangan menggunakan serif sebagai default meskipun konteksnya perpustakaan.

## 3. Application Shell

### Navigation

Menu petugas:
- Overview
- Books
- Categories
- Members
- Borrowing
- Returns
- Fines
- Reports

Menu anggota (jika tersedia):
- Discover Books
- My Borrowings
- My History
- Profile

Sediakan role-aware navigation jika sistem memiliki autentikasi dan role.

## 4. Information Architecture

| Page | Content |
|---|---|
| Dashboard | Collection and circulation overview |
| Book Catalog | Book listing and search |
| Book Detail | Book information and availability |
| Categories | Category management |
| Members | Member records |
| Borrowing | Borrowing transactions |
| Returns | Return processing |
| Fines | Fine records |
| Reports | Circulation reports |

## 5. Main Page Design

### A. Header

- Library name and logo.
- Search books.
- Navigation.
- User or staff menu.

### B. Overview / Discover

Untuk halaman katalog:
- Search bar yang menonjol.
- Category filters.
- Featured atau recently added books jika datanya tersedia.
- Book grid.
- Clear availability status.

Untuk dashboard petugas:
- Total titles.
- Total copies.
- Active borrowings.
- Overdue borrowings.
- Recent circulation activity.

Jangan mencampur dashboard petugas dengan katalog anggota dalam satu layout yang membingungkan.

### C. Book Catalog

Book card menampilkan:
- Cover.
- Title.
- Author.
- Category.
- Availability.

Gunakan ukuran cover dengan rasio konsisten. Jika cover tidak tersedia, gunakan placeholder yang rapi dengan inisial atau ikon buku.

### D. Book Detail

- Cover lebih besar.
- Title and author.
- ISBN.
- Publisher and publication year jika tersedia.
- Category.
- Description.
- Copy availability.
- Borrow action untuk anggota yang berhak.

### E. Borrowing & Returns

Tabel transaksi:
- Transaction ID.
- Member.
- Book.
- Borrow date.
- Due date.
- Return date.
- Status.

Gunakan tanggal dengan format konsisten dan status yang mudah dipahami.

## 6. Core Workflows

### Borrow a Book

1. Petugas mencari anggota.
2. Petugas memilih buku atau copy yang tersedia.
3. Sistem memeriksa ketersediaan.
4. Petugas menentukan due date sesuai aturan.
5. Transaksi dikonfirmasi.
6. Status copy berubah menjadi borrowed.

### Return a Book

1. Petugas mencari transaksi aktif.
2. Petugas memeriksa buku yang dikembalikan.
3. Sistem mencatat return date.
4. Sistem menghitung keterlambatan jika aturan denda tersedia.
5. Status copy kembali available.
6. Riwayat transaksi diperbarui.

## 7. Components

| Component | Responsibility |
|---|---|
| LibraryNavigation | Main navigation |
| BookSearch | Catalog search |
| BookCard | Book preview |
| BookCover | Cover presentation |
| AvailabilityBadge | Book availability |
| BookDetailPanel | Book information |
| MemberTable | Member records |
| BorrowingForm | Borrow transaction |
| ReturnForm | Return processing |
| CirculationTable | Transaction listing |
| FineSummary | Fine information |
| BackToPortal | Return to Portal ATI |

## 8. Interaction & Validation

- Search dapat menggunakan title, author, atau ISBN.
- Buku yang tidak tersedia tidak boleh dipinjam.
- Anggota harus memenuhi aturan peminjaman.
- Due date harus valid.
- Pengembalian harus merujuk pada transaksi aktif.
- Perhitungan denda mengikuti aturan yang ditentukan sistem.
- Jangan mengasumsikan nominal denda atau batas peminjaman tanpa ketentuan tugas.

## 9. Responsive Behavior

- Desktop: katalog 4 kolom, dashboard dengan tabel.
- Tablet: katalog 2–3 kolom.
- Mobile: katalog 2 kolom jika cover masih terbaca, atau satu kolom untuk detail.
- Tabel transaksi dapat menggunakan horizontal scroll atau tampilan ringkas.

## 10. Do / Don't

**Do**
- Gunakan cover buku yang konsisten.
- Buat pencarian mudah ditemukan.
- Pisahkan pengalaman anggota dan petugas.
- Tampilkan ketersediaan dengan jelas.
- Buat proses peminjaman dan pengembalian terstruktur.

**Don't**
- Jangan menggunakan dekorasi vintage berlebihan.
- Jangan membuat cover buku dengan rasio acak.
- Jangan menampilkan status availability palsu.
- Jangan menghitung denda dengan aturan yang belum ditetapkan.
- Jangan mencampur semua role dalam satu navigasi.

## 11. Acceptance Criteria

- Buku dapat dicari dan dilihat detailnya.
- Data buku dan anggota dapat dikelola.
- Peminjaman memeriksa ketersediaan.
- Pengembalian memperbarui status copy.
- Riwayat transaksi dapat ditelusuri.
- Denda mengikuti aturan yang dikonfigurasi.
- UI responsif dan mudah digunakan.
- Back to Portal menuju `/`.
