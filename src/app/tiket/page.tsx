import type { Metadata } from "next";
import { TiketApp } from "@/modules/tiket/TiketApp";

export const metadata: Metadata = {
  title: "SIN Tix | Event & Ticket Management · Portal Tugas ATI",
  description:
    "Modul 05: Platform daftar event, pemesanan tiket tervalidasi kuota, dan e-ticket digital dengan kode QR unik di Supabase.",
};

export default function TiketPage() {
  return <TiketApp />;
}
