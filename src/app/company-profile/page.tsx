import type { Metadata } from "next";
import { CompanyProfileView } from "@/modules/company-profile/CompanyProfileView";

export const metadata: Metadata = {
  title: "SINGROUP | Company Profile & Jasa Pembuatan Website",
  description:
    "Profil perusahaan SINGROUP: layanan pengembangan website, aplikasi bisnis, pricelist pembuatan web, dan formulir konsultasi Supabase.",
};

export default function CompanyProfilePage() {
  return <CompanyProfileView />;
}
