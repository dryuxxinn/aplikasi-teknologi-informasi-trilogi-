import { ArrowUp } from "lucide-react";
import { BackToPortal } from "@/components/shared/BackToPortal";
import { SmoothScrollProvider } from "@/components/shared/SmoothScrollProvider";
import { Reveal } from "@/components/shared/Reveal";
import { SingroupLogo } from "@/components/shared/BrandLogos";
import { SINGROUP_DATA } from "./data";
import { ServicesShowcase } from "./components/ServicesShowcase";
import { PricelistSection } from "./components/PricelistSection";
import { ContactSection } from "./components/ContactSection";

export function CompanyProfileView() {
  return (
    <SmoothScrollProvider>
      <div id="top" className="bg-[#f8faf9] text-[#18181b]">
        <BackToPortal
          moduleName="SINGROUP · Company Profile"
          moduleNumber="01"
          tone="dark"
        />

        {/* Sticky Minimal Corporate Navigation */}
        <header className="sticky top-0 z-40 h-[72px] border-b border-white/10 bg-[#10243a]/95 text-[#f5f6f7] backdrop-blur-md">
          <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <a
              href="#top"
              className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-white"
            >
              <SingroupLogo className="h-8 w-8 shrink-0" />
              <span>{SINGROUP_DATA.name}</span>
            </a>

            <nav
              aria-label="Navigasi SINGROUP"
              className="flex flex-wrap items-center gap-1 sm:gap-1.5"
            >
              <a
                href="#tentang"
                className="inline-flex min-h-11 items-center rounded-[10px] px-2.5 py-2 text-xs font-medium text-[#d4d4d8] transition-colors duration-200 hover:bg-white/10 hover:text-white sm:px-3 sm:text-sm"
              >
                Tentang
              </a>
              <a
                href="#layanan"
                className="inline-flex min-h-11 items-center rounded-[10px] px-2.5 py-2 text-xs font-medium text-[#d4d4d8] transition-colors duration-200 hover:bg-white/10 hover:text-white sm:px-3 sm:text-sm"
              >
                Layanan
              </a>
              <a
                href="#pricelist"
                className="inline-flex min-h-11 items-center rounded-[10px] px-2.5 py-2 text-xs font-medium text-[#d4d4d8] transition-colors duration-200 hover:bg-white/10 hover:text-white sm:px-3 sm:text-sm"
              >
                Pricelist
              </a>
              <a
                href="#alur-kerja"
                className="hidden min-h-11 items-center rounded-[10px] px-3 py-2 text-sm font-medium text-[#d4d4d8] transition-colors duration-200 hover:bg-white/10 hover:text-white md:inline-flex"
              >
                Alur Kerja
              </a>
              <a
                href="#kontak"
                className="inline-flex min-h-11 items-center rounded-[10px] bg-[#3478c8] px-3.5 py-2 text-xs font-medium text-white transition-colors duration-200 hover:bg-[#2864ad] sm:px-4 sm:text-sm"
              >
                Hubungi Kami
              </a>
            </nav>
          </div>
        </header>

        <main>
          {/* HERO — Modern Corporate + SINGROUP HQ Building Photo */}
          <section
            aria-labelledby="singroup-hero-heading"
            className="bg-[#10243a] text-[#f5f6f7]"
          >
            <div className="mx-auto max-w-7xl space-y-12 px-4 pb-16 pt-14 sm:px-6 sm:pb-24 sm:pt-20 lg:px-8">
              <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
                <div className="space-y-6 lg:col-span-8">
                  <p className="font-mono text-xs tracking-wider text-[#93c5fd]">
                    {SINGROUP_DATA.legalName}
                  </p>
                  <h1
                    id="singroup-hero-heading"
                    className="text-4xl font-bold leading-[1.06] tracking-tight text-white sm:text-5xl lg:text-[58px]"
                  >
                    {SINGROUP_DATA.headline}
                  </h1>
                </div>

                <div className="space-y-6 lg:col-span-4">
                  <p className="text-sm leading-relaxed text-[#cbd5e1] sm:text-base">
                    {SINGROUP_DATA.intro}
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href="#pricelist"
                      className="inline-flex min-h-12 items-center justify-center rounded-[10px] bg-[#3478c8] px-5 py-3 text-sm font-medium text-white transition-colors duration-200 hover:bg-[#2864ad]"
                    >
                      Lihat Pricelist Web
                    </a>
                    <a
                      href="#kontak"
                      className="inline-flex min-h-12 items-center justify-center rounded-[10px] border border-white/20 px-5 py-3 text-sm font-medium text-white transition-colors duration-200 hover:border-white/40 hover:bg-white/5"
                    >
                      Konsultasi Proyek
                    </a>
                  </div>
                </div>
              </div>

              <figure className="overflow-hidden rounded-2xl border border-white/10 bg-[#09090b]">
                <img
                  src={SINGROUP_DATA.buildingImage}
                  alt={SINGROUP_DATA.buildingAlt}
                  width={1280}
                  height={800}
                  fetchPriority="high"
                  className="aspect-[16/9] h-auto w-full object-cover sm:aspect-[21/10]"
                />
                <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-5 py-3.5 font-mono text-xs text-[#a1a1aa]">
                  <span>Kantor Pusat SINGROUP · {SINGROUP_DATA.address}</span>
                  <span>Email: {SINGROUP_DATA.email}</span>
                </figcaption>
              </figure>
            </div>
          </section>

          {/* SECTION 01 — Tentang SINGROUP */}
          <section
            id="tentang"
            aria-labelledby="tentang-heading"
            className="bg-[#f8faf9] py-20 sm:py-28"
          >
            <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
              <div className="lg:col-span-4">
                <div className="space-y-6 lg:sticky lg:top-24">
                  <p className="font-mono text-xs text-[#3478c8]">
                    01 / TENTANG SINGROUP
                  </p>
                  <dl className="space-y-3 border-t border-[#e4e4e7] pt-5 text-sm">
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#71717a]">Perusahaan</dt>
                      <dd className="text-right font-semibold text-[#18181b]">
                        {SINGROUP_DATA.name}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#71717a]">Berdiri</dt>
                      <dd className="text-right font-medium text-[#18181b]">
                        {SINGROUP_DATA.foundedYear}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#71717a]">Alamat</dt>
                      <dd className="text-right font-medium text-[#18181b]">
                        {SINGROUP_DATA.address}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#71717a]">Telepon</dt>
                      <dd className="text-right font-medium text-[#18181b]">
                        {SINGROUP_DATA.phone}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>

              <div className="space-y-10 lg:col-span-8">
                <Reveal>
                  <h2
                    id="tentang-heading"
                    className="text-3xl font-bold leading-[1.15] tracking-tight text-[#18181b] sm:text-4xl"
                  >
                    Website perusahaan bukan sekadar brosur daring, melainkan infrastruktur utama untuk mendukung pertumbuhan bisnis Anda.
                  </h2>
                </Reveal>

                <Reveal className="grid gap-8 border-t border-[#e4e4e7] pt-8 sm:grid-cols-2">
                  {SINGROUP_DATA.principles.map((principle) => (
                    <div key={principle.title} className="space-y-2.5">
                      <h3 className="text-base font-semibold text-[#18181b]">
                        {principle.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-[#52525b]">
                        {principle.body}
                      </p>
                    </div>
                  ))}
                </Reveal>
              </div>
            </div>
          </section>

          {/* SECTION 02 — Layanan Utama dengan Foto Editorial */}
          <section
            id="layanan"
            aria-labelledby="layanan-heading"
            className="bg-white py-20 sm:py-28"
          >
            <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
              <Reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div className="space-y-2">
                  <p className="font-mono text-xs text-[#3478c8]">
                    02 / LAYANAN SINGROUP
                  </p>
                  <h2
                    id="layanan-heading"
                    className="text-3xl font-bold tracking-tight text-[#18181b] sm:text-4xl"
                  >
                    Layanan pengembangan digital kami.
                  </h2>
                </div>
                <p className="max-w-sm text-sm text-[#52525b]">
                  Mulai dari halaman profil perusahaan hingga aplikasi web berbasis database untuk operasional harian.
                </p>
              </Reveal>

              <ServicesShowcase services={SINGROUP_DATA.services} />
            </div>
          </section>

          {/* SECTION 03 — Pricelist Pembuatan Website */}
          <PricelistSection packages={SINGROUP_DATA.pricelist} />

          {/* SECTION 04 — Alur Pengerjaan */}
          <section
            id="alur-kerja"
            aria-labelledby="alur-kerja-heading"
            className="bg-[#10243a] py-20 text-[#f5f6f7] sm:py-28"
          >
            <div className="mx-auto max-w-7xl space-y-14 px-4 sm:px-6 lg:px-8">
              <Reveal className="max-w-2xl space-y-2">
                <p className="font-mono text-xs text-[#93c5fd]">
                  04 / ALUR PENGERJAAN
                </p>
                <h2
                  id="alur-kerja-heading"
                  className="text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl"
                >
                  Proses terukur dari diskusi awal hingga website siap diluncurkan.
                </h2>
              </Reveal>

              <ol className="grid gap-10 border-t border-white/15 pt-10 md:grid-cols-3 md:gap-8">
                {SINGROUP_DATA.workflow.map((item) => (
                  <li key={item.num} className="space-y-4">
                    <span className="block font-mono text-3xl font-bold text-[#93c5fd]">
                      {item.num}
                    </span>
                    <h3 className="text-lg font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#d4d4d8]">
                      {item.detail}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* SECTION 05 — Kontak & Arsip Pesan Supabase */}
          <ContactSection />
        </main>

        {/* Corporate Footer */}
        <footer className="bg-[#10243a] text-[#f5f6f7]">
          <div className="mx-auto max-w-7xl space-y-10 px-4 py-14 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-6 border-b border-white/15 pb-10 sm:flex-row sm:items-end">
              <div className="space-y-1">
                <p className="text-3xl font-bold tracking-tight text-white sm:text-5xl">
                  {SINGROUP_DATA.name}
                </p>
                <p className="text-xs text-[#a1a1aa]">
                  {SINGROUP_DATA.legalName}
                </p>
              </div>
              <a
                href="#top"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] border border-white/20 px-4 py-2 text-xs font-medium text-white transition-colors duration-200 hover:border-white/40 hover:bg-white/10"
              >
                <span>Kembali ke Atas</span>
                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
            <div className="flex flex-col justify-between gap-2 font-mono text-xs text-[#a1a1aa] sm:flex-row">
              <p>Modul 01 · Company Profile SINGROUP · Portal Tugas ATI</p>
              <p>Smooth Scroll: Lenis · Backend: Supabase</p>
            </div>
          </div>
        </footer>
      </div>
    </SmoothScrollProvider>
  );
}
