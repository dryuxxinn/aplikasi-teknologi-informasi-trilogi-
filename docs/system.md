# Portal Tugas ATI
## System Design & UI/UX Documentation

**Project Name:** Portal Tugas ATI  
**Project Type:** Integrated Web Application Portal  
**Architecture:** Modular Monolith  
**Frontend:** Next.js + TypeScript  
**Styling:** Tailwind CSS  
**UI Components:** shadcn/ui  
**Icons:** Lucide React  
**Status:** Planning & Development

---

## 1. Project Overview

### 1.1 Description

Portal Tugas ATI merupakan sebuah platform web terintegrasi yang berfungsi sebagai pusat akses untuk berbagai aplikasi tugas perkuliahan.

Platform ini dirancang dengan konsep **Application Hub**, yaitu satu website utama yang menyediakan akses ke beberapa aplikasi dengan fungsi dan kebutuhan berbeda.

Setiap aplikasi dikembangkan sebagai modul independen dalam satu project, tetapi tetap menggunakan sistem navigasi, komponen UI, konfigurasi, dan design system yang sama.

### 1.2 Project Objectives

Tujuan pengembangan sistem:

- Mengintegrasikan seluruh tugas perkuliahan dalam satu platform.
- Menyediakan navigasi terpusat untuk mengakses setiap aplikasi.
- Mengimplementasikan modular architecture agar setiap modul mudah dikembangkan.
- Menerapkan reusable components untuk mengurangi duplikasi kode.
- Menghasilkan antarmuka yang konsisten, modern, dan responsif.
- Mempermudah penambahan aplikasi atau tugas baru di masa mendatang.

### 1.3 Application Modules

| No. | Module | Route | Description |
|---|---|---|---|
| 01 | Company Profile | `/company-profile` | Website profil perusahaan |
| 02 | Toko Online | `/toko-online` | Sistem penjualan produk online |
| 03 | Inventory | `/inventory` | Sistem pengelolaan inventaris |
| 04 | Library | `/library` | Sistem manajemen perpustakaan |
| 05 | Tiket | `/tiket` | Sistem pemesanan dan pengelolaan tiket |
| 06 | Tugas Lain | `/tugas-lain` | Modul tambahan yang dapat dikembangkan |

---

## 2. System Architecture

### 2.1 Architecture Concept

Sistem menggunakan pendekatan **Modular Monolith Architecture**.

Seluruh aplikasi berada dalam satu repository dan satu deployment environment. Setiap modul memiliki struktur kode dan tanggung jawab masing-masing.

Modul dapat menggunakan shared components tanpa harus membuat ulang komponen yang sudah tersedia.

### 2.2 Architecture Diagram

```text
                 PORTAL TUGAS ATI
                        |
                        |
                 Main Application
                        |
              Next.js App Router
                        |
          +-------------+-------------+
          |             |             |
        PORTAL        MODULES       SHARED
          |             |             |
       Homepage         |        UI Components
       Profile          |        Design System
       Task Cards       |        Utilities
                        |
       +----------------+----------------+
       |        |        |       |       |
     Company  Online  Inventory Library Ticket
     Profile  Store
       |        |        |       |       |
       +--------+--------+-------+-------+
                        |
                  Data Layer
                        |
                  Database
                  (Optional)
```

### 2.3 Architecture Principles

1. **Modularity:** Setiap aplikasi memiliki tanggung jawab dan struktur kode tersendiri.
2. **Reusability:** Komponen umum dikelola melalui shared directory.
3. **Scalability:** Modul baru dapat ditambahkan tanpa mengubah struktur utama.
4. **Maintainability:** Pemisahan kode mempermudah proses debugging dan pengembangan.
5. **Consistency:** Seluruh modul mengikuti standar desain dan navigasi yang sama.

---

## 3. Project Directory Structure

Struktur direktori yang direncanakan:

```text
portal-tugas-ati/
│
├── public/
│   ├── images/
│   ├── icons/
│   └── assets/
│
├── src/
│   │
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── globals.css
│   │   │
│   │   ├── company-profile/
│   │   │   └── page.tsx
│   │   │
│   │   ├── toko-online/
│   │   │   └── page.tsx
│   │   │
│   │   ├── inventory/
│   │   │   └── page.tsx
│   │   │
│   │   ├── library/
│   │   │   └── page.tsx
│   │   │
│   │   ├── tiket/
│   │   │   └── page.tsx
│   │   │
│   │   └── tugas-lain/
│   │       └── page.tsx
│   │
│   ├── modules/
│   │   ├── company-profile/
│   │   │   ├── components/
│   │   │   ├── sections/
│   │   │   └── types/
│   │   │
│   │   ├── toko-online/
│   │   │   ├── components/
│   │   │   ├── features/
│   │   │   └── types/
│   │   │
│   │   ├── inventory/
│   │   │   ├── components/
│   │   │   ├── features/
│   │   │   └── types/
│   │   │
│   │   ├── library/
│   │   │   ├── components/
│   │   │   ├── features/
│   │   │   └── types/
│   │   │
│   │   └── tiket/
│   │       ├── components/
│   │       ├── features/
│   │       └── types/
│   │
│   ├── components/
│   │   ├── shared/
│   │   │   ├── BackToPortal.tsx
│   │   │   ├── Navbar.tsx
│   │   │   ├── Footer.tsx
│   │   │   └── PageHeader.tsx
│   │   │
│   │   └── ui/
│   │       ├── Button.tsx
│   │       ├── Card.tsx
│   │       ├── Modal.tsx
│   │       ├── Input.tsx
│   │       └── Table.tsx
│   │
│   ├── lib/
│   │   ├── utils.ts
│   │   └── constants.ts
│   │
│   └── styles/
│       └── theme.css
│
├── package.json
├── tsconfig.json
├── next.config.ts
└── README.md
```

**Directory responsibilities:**

| Directory | Responsibility |
|---|---|
| `app/` | Routing dan entry point setiap halaman |
| `modules/` | Logic, fitur, dan komponen spesifik aplikasi |
| `components/shared/` | Komponen yang digunakan lintas modul |
| `components/ui/` | Komponen UI dasar |
| `lib/` | Utilities dan konfigurasi |
| `styles/` | Global styling dan design tokens |
| `public/` | Static assets |

---

## 4. Portal Main Application

### 4.1 Purpose

Portal merupakan halaman utama yang menjadi pusat navigasi seluruh aplikasi.

Halaman ini tidak berfungsi sebagai dashboard administrasi, melainkan sebagai application launcher yang menampilkan identitas mahasiswa dan daftar tugas.

### 4.2 Main Page Sections

**A. Navigation Bar**

Komponen:
- Logo / Portal ATI.
- Home.
- About.
- Student Profile.

**B. Hero Section**

Menampilkan:
- Judul utama: Welcome to My Academic Workspace.
- Deskripsi singkat platform.
- Informasi koleksi aplikasi.

**C. Student Profile**

Menampilkan informasi mahasiswa:
- Nama: Bergas Ahmad Ardiansyah.
- Program: Rekayasa Perangkat Lunak.
- Institusi: Universitas Trilogi.

**D. Application Directory**

Menampilkan seluruh modul dalam bentuk application cards.

Informasi setiap kartu:
- Nomor tugas.
- Ikon aplikasi.
- Nama aplikasi.
- Deskripsi singkat.
- Status pengembangan.
- Link menuju aplikasi.

**E. Footer**

Menampilkan copyright dan informasi pemilik project.

### 4.3 Application Card Specification

| Property | Description |
|---|---|
| Number | Nomor urut tugas |
| Icon | Identitas visual aplikasi |
| Title | Nama aplikasi |
| Description | Penjelasan singkat |
| Status | Development / Completed / Coming Soon |
| Action | Buka Aplikasi / Open Application |

### 4.4 Portal Navigation Flow

```text
             PORTAL HOMEPAGE
                    |
             APPLICATION GRID
                    |
         +----------+----------+
         |          |          |
      Company    Inventory   Library
      Profile       |          |
         |          |          |
         +----------+----------+
                    |
             BACK TO PORTAL
                    |
             PORTAL HOMEPAGE
```

---

## 5. Application Module Specifications

### 5.1 Module 01 — Company Profile

**Route:** `/company-profile`

**Purpose:** Menyediakan website informasi dan profil suatu perusahaan.

**Main Pages:**

| Page | Description |
|---|---|
| Home | Landing page perusahaan |
| About | Informasi dan sejarah perusahaan |
| Services | Daftar layanan perusahaan |
| Portfolio | Dokumentasi proyek |
| Team | Informasi anggota atau manajemen |
| Contact | Informasi dan form kontak |

**UI Characteristics:**
- Corporate design.
- Editorial layout.
- Strong typography.
- Professional imagery.
- Responsive navigation.

**Main Components:**
- HeroSection
- AboutSection
- ServicesGrid
- PortfolioGallery
- TeamSection
- ContactForm
- Footer

### 5.2 Module 02 — Toko Online

**Route:** `/toko-online`

**Purpose:** Menyediakan sistem transaksi dan penjualan produk secara online.

**Main Pages:**

| Page | Description |
|---|---|
| Home | Halaman utama toko |
| Products | Katalog produk |
| Product Detail | Informasi produk |
| Cart | Keranjang belanja |
| Checkout | Proses pemesanan |
| Orders | Riwayat transaksi |
| Profile | Informasi pengguna |

**Admin Features:**
- Product Management.
- Category Management.
- Order Management.
- Customer Management.
- Stock Management.
- Sales Reports.

**UI Characteristics:**
- Product-focused layout.
- Visual product cards.
- Search and filtering.
- Shopping cart interaction.
- Clear checkout flow.

### 5.3 Module 03 — Inventory Management

**Route:** `/inventory`

**Purpose:** Mengelola data barang, stok, supplier, serta transaksi barang masuk dan keluar.

**Main Pages:**

| Page | Description |
|---|---|
| Dashboard | Ringkasan inventaris |
| Products | Data barang |
| Categories | Kategori barang |
| Suppliers | Data supplier |
| Stock In | Barang masuk |
| Stock Out | Barang keluar |
| Stock History | Riwayat stok |
| Reports | Laporan inventaris |

**Dashboard Metrics:**
- Total Products.
- Total Stock.
- Low Stock Items.
- Out of Stock Items.
- Recent Stock Activities.

**Main Features:**
- CRUD barang.
- SKU Management.
- Stock In / Stock Out.
- Supplier Management.
- Stock History.
- Minimum Stock Alert.
- Report Export.

**UI Characteristics:**
- Enterprise dashboard.
- Sidebar navigation.
- Data tables.
- Statistics cards.
- Filtering and pagination.

### 5.4 Module 04 — Library Management

**Route:** `/library`

**Purpose:** Mengelola koleksi buku, anggota, peminjaman, dan pengembalian buku.

**Main Pages:**

| Page | Description |
|---|---|
| Dashboard | Statistik perpustakaan |
| Books | Katalog buku |
| Categories | Kategori buku |
| Members | Data anggota |
| Borrowing | Peminjaman buku |
| Returns | Pengembalian buku |
| Fines | Denda keterlambatan |
| Reports | Laporan perpustakaan |

**Main Features:**
- Book Management.
- Member Management.
- Book Search.
- Borrowing Management.
- Return Management.
- Automatic Fine Calculation.
- Availability Status.
- Library Reports.

**UI Characteristics:**
- Academic and clean interface.
- Book catalog layout.
- Book availability indicators.
- Borrowing history tables.
- Search-oriented navigation.

### 5.5 Module 05 — Ticket Management

**Route:** `/tiket`

**Purpose:** Menyediakan sistem pemesanan dan pengelolaan tiket acara.

**Main Pages:**

| Page | Description |
|---|---|
| Home | Daftar event |
| Events | Katalog acara |
| Event Detail | Detail acara |
| Ticket Selection | Pemilihan tiket |
| Checkout | Proses pemesanan |
| My Tickets | Tiket pengguna |
| Ticket Detail | Detail tiket dan QR Code |

**Admin Features:**
- Event Management.
- Ticket Category Management.
- Booking Management.
- Payment Verification.
- Check-in Management.
- Sales Reports.

**UI Characteristics:**
- Event-oriented interface.
- Promotional banners.
- Event cards.
- Ticket selection flow.
- QR Code ticket display.

### 5.6 Module 06 — Additional Task

**Route:** `/tugas-lain`

Modul ini disediakan sebagai placeholder untuk tugas tambahan.

Pengembangan dapat dilakukan dengan membuat direktori baru di `modules/` dan route baru di `app/`.

---

## 6. Shared Components & Design System

### 6.1 Shared Components

Komponen bersama digunakan untuk menjaga konsistensi tampilan dan perilaku antarmodul.

| Component | Function |
|---|---|
| BackToPortal | Navigasi kembali ke portal |
| Navbar | Navigasi halaman |
| Footer | Informasi bagian bawah halaman |
| PageHeader | Judul dan deskripsi halaman |
| Button | Tombol interaksi |
| Card | Container informasi |
| Modal | Dialog interaksi |
| Input | Form input |
| Table | Penyajian data |
| Toast | Notifikasi |
| Loading | Loading indicator |
| EmptyState | Tampilan data kosong |
| ErrorState | Tampilan kesalahan |

### 6.2 Design Tokens

Mengacu pada `docs/design.md` (Modern Tech / Premium SaaS: Midnight Navy, Electric Blue, Cool Gray):

**Typography**
- Primary Font: Geist Sans (sans-serif exclusively, no serif).
- Monospace Font: Geist Mono untuk nomor modul, route, dan metadata teknis.
- Heading: Semibold / Bold.
- Body: Regular (`15–16px`).

**Color Palette**

| Token | Hex | Usage |
|---|---|---|
| Midnight Navy | `#0F172A` | Primary headings, dark architectural panels, brand mark |
| Electric Blue | `#2563EB` | Primary actions, active states, focus rings (dengan teks putih `#FFFFFF`, WCAG AA) |
| Electric Blue Hover | `#1D4ED8` | Primary hover state |
| Electric Blue Soft | `#EFF6FF` | Soft highlight surface |
| Background | `#F8FAFC` | Main page background (Cool Gray 50) |
| Surface (White) | `#FFFFFF` | Cards and panels |
| Secondary Surface | `#F1F5F9` | Subtle panels and icon containers (Cool Gray 100) |
| Foreground | `#0F172A` | Main text |
| Secondary Text | `#475569` | Body descriptions (Cool Gray 600) |
| Muted | `#64748B` | Captions and metadata (Cool Gray 500) |
| Border | `#E2E8F0` | Borders and section dividers (Cool Gray 200) |
| Success | `#15803D` | Success state |
| Warning | `#B45309` | Warning state |
| Danger | `#B91C1C` | Error state |

**Layout Standards**
- Card radius: 16px, Button/Input radius: 10px.
- Consistent spacing scale (kelipatan 4px).
- Responsive grid (max width 1280px).
- Clear visual hierarchy.
- Accessible color contrast.

### 6.3 Design Consistency

Setiap modul dapat mempunyai identitas visual tersendiri, tetapi tetap mengikuti standar dasar:

1. Consistent typography.
2. Consistent button behavior.
3. Consistent form patterns.
4. Consistent notification patterns.
5. Consistent responsive behavior.
6. Consistent back-to-portal navigation.

---

## 7. Routing Architecture

Sistem menggunakan Next.js App Router.

| Route | Module |
|---|---|
| `/` | Portal Homepage |
| `/company-profile` | Company Profile |
| `/toko-online` | Online Store |
| `/inventory` | Inventory |
| `/library` | Library |
| `/tiket` | Ticket Management |
| `/tugas-lain` | Additional Task |

Setiap route memiliki entry point tersendiri dan memanggil komponen dari direktori modul terkait.

Contoh:

```tsx
// src/app/inventory/page.tsx

import { InventoryDashboard } from
  "@/modules/inventory/components/InventoryDashboard";

export default function InventoryPage() {
  return <InventoryDashboard />;
}
```

---

## 8. Navigation & User Experience

### 8.1 Main Navigation

Portal menyediakan navigasi menuju setiap aplikasi melalui application cards.

### 8.2 Module Navigation

Setiap aplikasi memiliki navigasi internal sesuai kebutuhan fungsionalnya.

### 8.3 Back to Portal

Seluruh modul wajib menyediakan tombol kembali ke portal utama.

Contoh:

```text
[← Back to Portal]
```

Komponen ini diletakkan pada posisi navigasi yang mudah ditemukan pengguna.

### 8.4 Responsive Design

Sistem mendukung tiga kategori perangkat:

| Device | Layout |
|---|---|
| Desktop | Full navigation and multi-column grid |
| Tablet | Adaptive grid and navigation |
| Mobile | Single-column layout and mobile navigation |

---

## 9. Development Standards

### 9.1 Coding Standards

- Menggunakan TypeScript.
- Mengutamakan functional components.
- Menggunakan reusable components.
- Memisahkan business logic dari presentation.
- Menghindari duplikasi kode.
- Menggunakan penamaan file yang konsisten.
- Memastikan setiap modul memiliki batas tanggung jawab yang jelas.

### 9.2 Component Naming

Gunakan PascalCase untuk React components.

Contoh:

```text
BackToPortal.tsx
InventoryDashboard.tsx
ProductTable.tsx
BookCatalog.tsx
TicketCard.tsx
```

### 9.3 Module Isolation

Setiap modul harus mengelola komponen, fitur, dan tipe datanya sendiri.

Modul tidak boleh bergantung langsung pada implementasi internal modul lain.

Jika diperlukan komponen bersama, pindahkan ke shared components.

---

## 10. Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | React framework and App Router |
| React | UI development |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| Lucide React | Icons |
| Lenis | Smooth scroll untuk halaman editorial |
| Supabase (`@supabase/supabase-js`) | PostgreSQL database & REST API backend |
| Vercel | Deployment & serverless hosting |

Technology selection can be adjusted based on the requirements of each assignment.

---

## 11. Implementation Roadmap

### Phase 1 — Project Foundation
- [ ] Initialize Next.js project.
- [ ] Configure TypeScript.
- [ ] Configure Tailwind CSS.
- [ ] Install UI dependencies.
- [ ] Prepare directory structure.
- [ ] Create shared components.

### Phase 2 — Main Portal
- [ ] Create portal homepage.
- [ ] Create student profile section.
- [ ] Create application cards.
- [ ] Implement routing.
- [ ] Implement responsive layout.

### Phase 3 — Application Modules
- [ ] Company Profile.
- [ ] Toko Online.
- [ ] Inventory Management.
- [ ] Library Management.
- [ ] Ticket Management.
- [ ] Additional Task Module.

### Phase 4 — Integration
- [ ] Integrate shared navigation.
- [ ] Integrate design system.
- [ ] Validate application routes.
- [ ] Test responsive behavior.
- [ ] Test module isolation.

### Phase 5 — Finalization
- [ ] Functional testing.
- [ ] UI consistency review.
- [ ] Error handling.
- [ ] Performance optimization.
- [ ] Production deployment.

---

## 12. Future Development

Sistem dirancang agar dapat dikembangkan lebih lanjut melalui:

- Penambahan modul tugas baru.
- Centralized authentication.
- Centralized student profile.
- Shared database infrastructure.
- Unified application navigation.
- Centralized notification system.
- Application monitoring.

Fitur tambahan hanya akan diimplementasikan jika dibutuhkan oleh masing-masing tugas.

---

## 13. Conclusion

Portal Tugas ATI dirancang sebagai platform terintegrasi untuk mengelola dan mengakses berbagai aplikasi tugas perkuliahan.

Dengan menerapkan Modular Monolith Architecture, setiap aplikasi dapat dikembangkan secara terstruktur tanpa mengorbankan konsistensi dan kemudahan pemeliharaan.

Penggunaan shared components dan centralized routing memungkinkan seluruh aplikasi memiliki pengalaman pengguna yang konsisten sekaligus mempertahankan karakteristik masing-masing modul.

**Core Concept: One Portal, Multiple Applications, One Integrated Ecosystem.**