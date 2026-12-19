import type { Metadata } from "next";
import { TokoOnlineApp } from "@/modules/toko-online/TokoOnlineApp";

export const metadata: Metadata = {
  title: "SIN STORE | Gaming Gear & Top Up Game · Portal Tugas ATI",
  description:
    "Modul 02: SIN STORE oleh SINGROUP, toko online alat gaming (keyboard, mouse, headset) dan top up game terhubung ke Supabase.",
};

export default function TokoOnlinePage() {
  return <TokoOnlineApp />;
}
