export type TaskStatus = "completed" | "development" | "coming-soon";

export type TaskIconKey =
  | "building"
  | "shopping-bag"
  | "boxes"
  | "book-open"
  | "ticket"
  | "layers";

export interface CourseTask {
  number: string;
  slug: string;
  title: string;
  summary: string;
  href: string;
  apiBase: string | null;
  tables: string[];
  status: TaskStatus;
  icon: TaskIconKey;
}

export const STUDENT_PROFILE = {
  name: "Bergas Ahmad Ardiansyah",
  initials: "BA",
  program: "Rekayasa Perangkat Lunak",
  institution: "Universitas Trilogi",
  courseName: "Aplikasi Teknologi Informasi",
  schedule: "Kelas Sabtu",
};

export const COURSE_TASKS: CourseTask[] = [
  {
    number: "01",
    slug: "company-profile",
    title: "Company Profile",
    summary:
      "Website profil perusahaan SINGROUP lengkap dengan galeri gedung, layanan, pricelist pembuatan web, Lenis smooth scroll, dan kontak Supabase.",
    href: "/company-profile",
    apiBase: "/api/company-profile",
    tables: ["company_messages"],
    status: "completed",
    icon: "building",
  },
  {
    number: "02",
    slug: "toko-online",
    title: "Toko Online",
    summary:
      "SIN STORE (alat gaming & top up game) lengkap dengan ringkasan penjualan live, keranjang, checkout, dan manajemen pesanan Supabase.",
    href: "/toko-online",
    apiBase: "/api/toko-online",
    tables: ["shop_products", "shop_orders", "shop_order_items"],
    status: "completed",
    icon: "shopping-bag",
  },
  {
    number: "03",
    slug: "inventory",
    title: "Inventory",
    summary:
      "SIN Inventory dengan sidebar operasional, 4 metrik stok real, peringatan stok menipis, Stock In/Out tervalidasi, dan ledger Supabase.",
    href: "/inventory",
    apiBase: "/api/inventory",
    tables: ["inv_items", "inv_movements"],
    status: "completed",
    icon: "boxes",
  },
  {
    number: "04",
    slug: "library",
    title: "Library",
    summary:
      "Trilogi Digital Library dengan mode Katalog Anggota & Sirkulasi Petugas, peminjaman, dan pengembalian buku Supabase.",
    href: "/library",
    apiBase: "/api/library",
    tables: ["lib_books", "lib_loans"],
    status: "completed",
    icon: "book-open",
  },
  {
    number: "05",
    slug: "tiket",
    title: "Tiket",
    summary:
      "SIN Tix untuk jelajah event, pemesanan tiket tervalidasi kuota, dan e-ticket digital dengan kode QR unik Supabase.",
    href: "/tiket",
    apiBase: "/api/tiket",
    tables: ["ticket_events", "ticket_bookings"],
    status: "completed",
    icon: "ticket",
  },
  {
    number: "06",
    slug: "tugas-lain",
    title: "Tugas Lain",
    summary:
      "Slot cadangan untuk modul tugas berikutnya. Dapat diaktifkan kapan saja dengan menambah folder baru di src/modules/.",
    href: "/tugas-lain",
    apiBase: null,
    tables: [],
    status: "coming-soon",
    icon: "layers",
  },
];

export const TASK_STATUS_LABEL: Record<TaskStatus, string> = {
  completed: "Selesai",
  development: "Dalam Pengembangan",
  "coming-soon": "Segera Hadir",
};
