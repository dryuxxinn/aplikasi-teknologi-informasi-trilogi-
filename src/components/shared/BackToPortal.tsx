import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface BackToPortalProps {
  moduleName: string;
  moduleNumber: string;
  tone?: "light" | "dark";
}

export function BackToPortal({
  moduleName,
  moduleNumber,
  tone = "light",
}: BackToPortalProps) {
  const isDark = tone === "dark";

  return (
    <div
      className={
        isDark
          ? "border-b border-white/10 bg-[#0f172a] text-[#f8fafc]"
          : "border-b border-[#e2e8f0] bg-white text-[#0f172a]"
      }
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className={`inline-flex min-h-11 items-center gap-2 rounded-[10px] px-3 py-2 text-sm font-medium transition-colors duration-200 ${
            isDark
              ? "text-[#e2e8f0] hover:bg-white/10 hover:text-white"
              : "text-[#0f172a] hover:bg-[#eff6ff] hover:text-[#2563eb]"
          }`}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Portal ATI</span>
        </Link>

        <div className="flex items-center gap-2.5 text-xs">
          <span
            className={`font-mono font-medium ${
              isDark ? "text-[#93c5fd]" : "text-[#2563eb]"
            }`}
          >
            Modul {moduleNumber}
          </span>
          <span
            className={`hidden font-medium sm:inline ${
              isDark ? "text-[#f8fafc]" : "text-[#0f172a]"
            }`}
          >
            {moduleName}
          </span>
        </div>
      </div>
    </div>
  );
}
