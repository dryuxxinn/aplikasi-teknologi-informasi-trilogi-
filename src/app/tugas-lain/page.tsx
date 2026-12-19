import type { Metadata } from "next";
import { COURSE_TASKS } from "@/config/tasks";
import { ModuleScaffold } from "@/components/shared/ModuleScaffold";

export const metadata: Metadata = {
  title: "Tugas Lain | Portal Tugas ATI",
};

export default function TugasLainPage() {
  const task = COURSE_TASKS[5];

  return (
    <ModuleScaffold
      task={task}
      plannedPages={[
        "Slot cadangan untuk tugas ke-6 atau modul tambahan lainnya",
        "Siap menggunakan design tokens dan BackToPortal yang sama",
      ]}
      nextSteps={[
        "Perbarui nama, deskripsi, route, dan status pada entri nomor 06 di src/config/tasks.ts.",
        "Tambahkan folder modul baru di src/modules/<nama-modul>/ sesuai docs/system.md.",
        "Tambahkan tabel baru di supabase/schema.sql dan jalankan di Supabase SQL Editor bila diperlukan.",
      ]}
    />
  );
}
