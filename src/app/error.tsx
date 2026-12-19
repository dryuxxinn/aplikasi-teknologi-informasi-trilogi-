"use client";

import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f8fafc] px-4 text-[#0f172a]">
      <div className="w-full max-w-md space-y-5 rounded-2xl border border-[#e2e8f0] bg-white p-8 text-center">
        <p className="font-mono text-xs font-medium text-[#b91c1c]">
          APPLICATION ERROR
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-[#0f172a]">
          Terjadi kesalahan saat memuat halaman.
        </h1>
        <p className="text-sm leading-relaxed text-[#475569]">
          {error.message || "Silakan coba muat ulang atau kembali ke Portal Tugas ATI."}
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-11 items-center justify-center rounded-[10px] bg-[#2563eb] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1d4ed8]"
          >
            Coba Lagi
          </button>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center rounded-[10px] border border-[#e2e8f0] bg-white px-5 py-2.5 text-sm font-medium text-[#0f172a] hover:bg-[#f8fafc]"
          >
            Kembali ke Portal
          </Link>
        </div>
      </div>
    </main>
  );
}
