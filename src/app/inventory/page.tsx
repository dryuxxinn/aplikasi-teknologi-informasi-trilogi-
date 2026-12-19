import type { Metadata } from "next";
import { InventoryApp } from "@/modules/inventory/InventoryApp";

export const metadata: Metadata = {
  title: "SIN Inventory | Inventory Management · Portal Tugas ATI",
  description:
    "Modul 03: Sistem manajemen inventaris, stok masuk/keluar, dan riwayat mutasi terhubung ke Supabase.",
};

export default function InventoryPage() {
  return <InventoryApp />;
}
