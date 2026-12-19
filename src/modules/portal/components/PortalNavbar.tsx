"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { PortalLogo } from "@/components/shared/BrandLogos";

const NAV_ITEMS = [
  { href: "#top", label: "Home" },
  { href: "#about", label: "Tentang" },
  { href: "#profile", label: "Profil" },
  { href: "#modules", label: "Aplikasi" },
];

export function PortalNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 h-[72px] border-b border-[#e2e8f0] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="inline-flex min-h-11 items-center gap-3 text-[#0f172a]"
        >
          <PortalLogo className="h-9 w-9 shrink-0" />
          <div className="leading-tight">
            <span className="block text-[15px] font-semibold tracking-tight text-[#0f172a]">
              Portal Tugas ATI
            </span>
            <span className="hidden text-xs text-[#64748b] sm:block">
              Universitas Trilogi
            </span>
          </div>
        </a>

        <div className="hidden items-center gap-6 md:flex">
          <nav
            aria-label="Navigasi utama portal"
            className="flex items-center gap-1"
          >
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="inline-flex min-h-11 items-center rounded-[10px] px-3.5 py-2 text-sm font-medium text-[#475569] transition-colors duration-150 hover:bg-[#f1f5f9] hover:text-[#0f172a]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <a
            href="#modules"
            className="inline-flex min-h-10 items-center justify-center rounded-[10px] bg-[#2563eb] px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#1d4ed8]"
          >
            Buka Direktori
          </a>
        </div>

        <button
          type="button"
          aria-expanded={menuOpen}
          aria-controls="portal-mobile-nav"
          aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          onClick={() => setMenuOpen((prev) => !prev)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-[#e2e8f0] bg-white text-[#0f172a] transition-colors hover:bg-[#f1f5f9] md:hidden"
        >
          {menuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {menuOpen && (
        <nav
          id="portal-mobile-nav"
          aria-label="Navigasi seluler portal"
          className="border-b border-[#e2e8f0] bg-white px-4 py-4 md:hidden"
        >
          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-11 items-center rounded-[10px] px-3 py-2 text-sm font-medium text-[#0f172a] hover:bg-[#f1f5f9]"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
