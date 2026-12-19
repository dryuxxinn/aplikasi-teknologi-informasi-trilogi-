import type { Metadata } from "next";
import { LibraryApp } from "@/modules/library/LibraryApp";

export const metadata: Metadata = {
  title: "Trilogi Digital Library | Library Management · Portal Tugas ATI",
  description:
    "Modul 04: Sistem manajemen perpustakaan digital, katalog buku, peminjaman, dan pengembalian Supabase.",
};

export default function LibraryPage() {
  return <LibraryApp />;
}
