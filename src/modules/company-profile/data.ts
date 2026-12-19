export interface SingroupService {
  code: string;
  title: string;
  category: string;
  image: string;
  imageAlt: string;
  detail: string;
  deliverable: string;
  stack: string;
}

export interface PricelistPackage {
  id: string;
  code: string;
  name: string;
  price: string;
  estimate: string;
  idealFor: string;
  features: string[];
  recommendedNote?: string;
}

export const SINGROUP_DATA = {
  name: "SINGROUP",
  legalName: "PT Sinergi Nusantara Teknologi (SINGROUP)",
  headline:
    "Membangun website dan sistem informasi bisnis yang rapi, cepat, dan siap berkembang.",
  intro:
    "SINGROUP adalah perusahaan pengembangan perangkat lunak web yang membantu bisnis merancang situs perusahaan, toko online, hingga sistem operasional berbasis database modern.",
  buildingImage: "/images/singroup/building.jpg",
  buildingAlt:
    "Gedung kantor pusat SINGROUP dengan arsitektur kaca dan batu kapur modern",
  foundedYear: "[Tahun Berdiri]",
  address: "[Alamat Kantor Pusat SINGROUP, Jakarta]",
  email: "kontak@singroup.example",
  phone: "[Nomor Telepon SINGROUP]",
  principles: [
    {
      title: "Arsitektur Modular & Mudah Dirawat",
      body: "Kode sumber disusun terstruktur dengan TypeScript dan Next.js sehingga penambahan fitur di masa depan tidak mengganggu modul yang sudah berjalan.",
    },
    {
      title: "Transparansi Ruang Lingkup & Biaya",
      body: "Setiap paket pembuatan website dilengkapi rincian fitur, estimasi waktu pengerjaan, serta dokumentasi serah terima yang jelas sejak awal.",
    },
  ],
  services: [
    {
      code: "01",
      title: "Pengembangan Website & Company Profile",
      category: "WEB PUBLIK",
      image: "/images/singroup/service-company-web.jpg",
      imageAlt:
        "Ruang kerja desain web SINGROUP menampilkan tata letak situs perusahaan modern",
      detail:
        "Perancangan situs profil perusahaan, katalog produk, dan landing page dengan desain responsif, navigasi halus, serta integrasi formulir kontak langsung ke database.",
      deliverable:
        "Desain responsif lintas perangkat, optimasi kecepatan muat, dan integrasi formulir pesan.",
      stack: "Next.js App Router / Tailwind CSS / Lenis / Supabase",
    },
    {
      code: "02",
      title: "Aplikasi Web Operasional & E-Commerce",
      category: "APLIKASI BISNIS",
      image: "/images/singroup/service-webapp.jpg",
      imageAlt:
        "Monitor kantor modern menampilkan antarmuka dashboard aplikasi web bisnis SINGROUP",
      detail:
        "Pembuatan aplikasi web kustom seperti toko online, sistem inventaris gudang, perpustakaan digital, hingga platform pemesanan tiket dengan panel pengelolaan data.",
      deliverable:
        "Aplikasi full-stack siap pakai, panel admin CRUD, dan panduan operasional tim.",
      stack: "Next.js / TypeScript / REST API / PostgreSQL",
    },
    {
      code: "03",
      title: "Arsitektur Database & Integrasi Cloud",
      category: "INFRASTRUKTUR DATA",
      image: "/images/singroup/service-database.jpg",
      imageAlt:
        "Ruang rekayasa infrastruktur cloud dan server modern milik SINGROUP",
      detail:
        "Migrasi pencatatan manual ke database relasional PostgreSQL terpusat, perancangan endpoint API, serta konfigurasi deployment produksi di cloud.",
      deliverable:
        "Skema database relasional, endpoint API terdokumentasi, dan setup deployment Vercel.",
      stack: "PostgreSQL / Supabase / Serverless API / Vercel",
    },
  ] satisfies SingroupService[],
  pricelist: [
    {
      id: "company-profile",
      code: "PKT-01",
      name: "Company Profile & Landing Page",
      price: "Rp 3.500.000",
      estimate: "7–10 hari kerja",
      idealFor:
        "UMKM, konsultan, atau perusahaan yang membutuhkan profil resmi dan formulir kontak.",
      features: [
        "Hingga 5 section atau halaman utama responsif (Desktop & Mobile)",
        "Formulir kontak terhubung ke database Supabase / notifikasi email",
        "Optimasi struktur heading, metadata SEO dasar, dan kecepatan muat",
        "Deployment ke domain pilihan + revisi minor 2 kali",
      ],
    },
    {
      id: "website-bisnis",
      code: "PKT-02",
      name: "Website Bisnis & Katalog Produk",
      price: "Rp 7.500.000",
      estimate: "2–3 minggu",
      idealFor:
        "Perusahaan dengan banyak layanan, portofolio, atau katalog produk yang sering diperbarui.",
      features: [
        "Desain kustom lengkap dengan halaman katalog, filter, dan detail item",
        "Panel admin sederhana untuk tambah, ubah, dan hapus konten",
        "Integrasi WhatsApp bisnis, peta lokasi, dan pencatatan prospek",
        "Dokumentasi penggunaan admin + garansi perbaikan bug 30 hari",
      ],
    },
    {
      id: "toko-online",
      code: "PKT-03",
      name: "Toko Online / E-Commerce",
      price: "Rp 14.000.000",
      estimate: "3–5 minggu",
      idealFor:
        "Brand retail yang ingin mengelola transaksi, stok barang, dan riwayat pesanan secara mandiri.",
      features: [
        "Katalog produk, pencarian, keranjang belanja, dan alur checkout",
        "Manajemen stok otomatis, daftar pesanan, dan status pengiriman",
        "Database relasional PostgreSQL + REST API siap integrasi pembayaran",
        "Pelatihan singkat pengelolaan toko + garansi bug 60 hari",
      ],
    },
    {
      id: "sistem-kustom",
      code: "PKT-04",
      name: "Sistem Web Kustom (Inventory / Booking / ERP)",
      price: "Mulai Rp 25.000.000",
      estimate: "5–8 minggu",
      idealFor:
        "Perusahaan yang membutuhkan alur kerja khusus seperti gudang, perpustakaan, atau tiket.",
      features: [
        "Analisis alur bisnis, perancangan skema database, dan hak akses multi-peran",
        "Dashboard pelaporan operasional, mutasi data, dan ekspor laporan",
        "Arsitektur modular siap skala dengan dokumentasi teknis lengkap",
        "Pendampingan implementasi tim + dukungan teknis pasca-rilis",
      ],
    },
  ] satisfies PricelistPackage[],
  workflow: [
    {
      num: "01",
      title: "Pemetaan Kebutuhan",
      detail:
        "Mencatat tujuan bisnis, ruang lingkup halaman, serta struktur data yang dibutuhkan sebelum desain dimulai.",
    },
    {
      num: "02",
      title: "Desain & Pengembangan",
      detail:
        "Membangun antarmuka responsif, skema database PostgreSQL, dan API backend secara paralel dengan pratinjau berkala.",
    },
    {
      num: "03",
      title: "Pengujian & Peluncuran",
      detail:
        "Verifikasi fungsi lintas perangkat, deployment ke server produksi, serta serah terima penuh akses dan dokumentasi.",
    },
  ],
};
