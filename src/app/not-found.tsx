import Link from "next/link";

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f8fafc] px-4 text-[#0f172a]">
      <div className="w-full max-w-md space-y-5 rounded-2xl border border-[#e2e8f0] bg-white p-8 text-center">
        <p className="font-mono text-xs font-semibold text-[#2563eb]">404</p>
        <h1 className="text-2xl font-bold tracking-tight text-[#0f172a]">
          Halaman tidak ditemukan.
        </h1>
        <p className="text-sm leading-relaxed text-[#475569]">
          Route yang Anda akses tidak tersedia di Portal Tugas ATI. Kembali ke halaman utama untuk memilih modul yang tersedia.
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center rounded-[10px] bg-[#2563eb] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1d4ed8]"
          >
            Kembali ke Portal Tugas ATI
          </Link>
        </div>
      </div>
    </main>
  );
}
