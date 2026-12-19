import Link from "next/link";
import { ArrowUpRight, GraduationCap, Layers3, MapPin } from "lucide-react";
import { SmoothScrollProvider } from "@/components/shared/SmoothScrollProvider";
import { Reveal } from "@/components/shared/Reveal";
import { PortalLogo } from "@/components/shared/BrandLogos";
import { COURSE_TASKS, STUDENT_PROFILE } from "@/config/tasks";
import { PortalNavbar } from "./components/PortalNavbar";
import { DbHealthStatus } from "./components/DbHealthStatus";
import { ApplicationDirectory } from "./components/ApplicationDirectory";

export function PortalHome() {
  const activeModules = COURSE_TASKS.filter(
    (task) => task.status !== "coming-soon"
  );

  return (
    <SmoothScrollProvider>
      <div
        id="top"
        className="flex min-h-screen flex-col bg-[#f8fafc] text-[#0f172a]"
      >
        <PortalNavbar />

        <main className="flex-1">
          {/* HERO SECTION — Spacious Modern Tech SaaS Canvas */}
          <section
            aria-labelledby="portal-hero-heading"
            className="border-b border-[#e2e8f0] bg-white"
          >
            <div className="mx-auto grid max-w-7xl gap-14 px-4 py-20 sm:px-6 sm:py-24 lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-8 lg:py-28">
              <div className="space-y-7 lg:col-span-7">
                <h1
                  id="portal-hero-heading"
                  className="text-4xl font-bold leading-[1.06] tracking-[-0.03em] text-[#0f172a] sm:text-5xl lg:text-[60px]"
                >
                  Academic workspace for integrated web applications.
                </h1>

                <p className="max-w-xl text-base leading-relaxed text-[#475569] sm:text-lg">
                  Pusat aplikasi web untuk mata kuliah{" "}
                  <span className="font-medium text-[#0f172a]">
                    {STUDENT_PROFILE.courseName} ({STUDENT_PROFILE.schedule})
                  </span>{" "}
                  di {STUDENT_PROFILE.institution}. Seluruh proyek disusun dalam satu arsitektur modular monolith berbasis Next.js App Router dan Supabase.
                </p>

                <div className="flex flex-wrap items-center gap-3.5 pt-2">
                  <a
                    href="#modules"
                    className="inline-flex min-h-12 items-center justify-center rounded-[10px] bg-[#2563eb] px-6 py-3 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#1d4ed8]"
                  >
                    Lihat Direktori Aplikasi
                  </a>
                  <a
                    href="#profile"
                    className="inline-flex min-h-12 items-center justify-center rounded-[10px] border border-[#cbd5e1] bg-white px-6 py-3 text-sm font-medium text-[#0f172a] transition-colors duration-150 hover:bg-[#f8fafc]"
                  >
                    Profil Mahasiswa
                  </a>
                </div>
              </div>

              {/* Architectural Application Overview Panel (Midnight Navy) */}
              <div className="lg:col-span-5">
                <div className="overflow-hidden rounded-2xl border border-[#1e293b] bg-[#0f172a] text-[#f8fafc] shadow-[0_20px_50px_-24px_rgba(15,23,42,0.45)]">
                  <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
                    <span className="font-mono text-xs font-medium text-[#93c5fd]">
                      portal-tugas-ati
                    </span>
                    <span className="font-mono text-xs text-[#94a3b8]">
                      Next.js App Router
                    </span>
                  </div>

                  <div className="divide-y divide-white/10 px-6 py-2">
                    {activeModules.map((mod) => (
                      <Link
                        key={mod.slug}
                        href={mod.href}
                        className="group flex min-h-12 items-center justify-between gap-4 py-3 text-sm transition-colors hover:text-[#93c5fd]"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span className="font-mono text-xs text-[#64748b] group-hover:text-[#93c5fd]">
                            {mod.number}
                          </span>
                          <span className="truncate font-medium text-[#f8fafc] group-hover:text-white">
                            {mod.title}
                          </span>
                        </div>
                        <div className="flex shrink-0 items-center gap-2 font-mono text-xs text-[#94a3b8]">
                          <span className="hidden sm:inline">{mod.href}</span>
                          <ArrowUpRight
                            className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        </div>
                      </Link>
                    ))}
                  </div>

                  <div className="flex items-center justify-between border-t border-white/10 bg-[#1e293b]/70 px-6 py-3.5 font-mono text-xs text-[#cbd5e1]">
                    <span>Shared Data Layer</span>
                    <span className="text-[#93c5fd]">Supabase PostgreSQL</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ABOUT & STUDENT PROFILE SECTION */}
          <section
            id="about"
            aria-labelledby="about-heading"
            className="py-20 sm:py-28"
          >
            <Reveal className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-start lg:px-8">
              <div className="space-y-4 lg:col-span-7">
                <p className="font-mono text-xs font-medium tracking-wider text-[#2563eb]">
                  ARCHITECTURE OVERVIEW
                </p>
                <h2
                  id="about-heading"
                  className="text-3xl font-bold tracking-[-0.02em] text-[#0f172a] sm:text-4xl"
                >
                  Satu repositori modular untuk seluruh proyek perkuliahan.
                </h2>
                <p className="max-w-2xl text-base leading-relaxed text-[#475569]">
                  Setiap aplikasi dikelola sebagai modul mandiri di dalam{" "}
                  <code className="rounded bg-[#e2e8f0]/60 px-1.5 py-0.5 font-mono text-xs text-[#0f172a]">
                    src/modules/
                  </code>{" "}
                  dengan endpoint serverless tersendiri pada{" "}
                  <code className="rounded bg-[#e2e8f0]/60 px-1.5 py-0.5 font-mono text-xs text-[#0f172a]">
                    src/app/api/
                  </code>
                  . Pendekatan ini menjaga isolasi kode antar-tugas sekaligus mempertahankan navigasi, sistem desain, dan konfigurasi deployment Vercel yang seragam.
                </p>
              </div>

              <aside
                id="profile"
                aria-labelledby="profile-heading"
                className="rounded-2xl border border-[#e2e8f0] bg-white p-7 sm:p-8 lg:col-span-5"
              >
                <div className="flex items-center gap-4 border-b border-[#f1f5f9] pb-6">
                  <div
                    aria-hidden="true"
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#0f172a] font-mono text-base font-bold text-white"
                  >
                    {STUDENT_PROFILE.initials}
                  </div>
                  <div className="space-y-0.5">
                    <p className="font-mono text-xs text-[#64748b]">
                      STUDENT PROFILE
                    </p>
                    <h2
                      id="profile-heading"
                      className="text-xl font-semibold tracking-tight text-[#0f172a]"
                    >
                      {STUDENT_PROFILE.name}
                    </h2>
                  </div>
                </div>

                <dl className="mt-6 space-y-4 text-[15px]">
                  <div className="flex items-center gap-3.5 text-[#475569]">
                    <GraduationCap
                      className="h-4 w-4 shrink-0 text-[#2563eb]"
                      aria-hidden="true"
                    />
                    <dt className="sr-only">Program Studi</dt>
                    <dd className="font-medium text-[#0f172a]">
                      {STUDENT_PROFILE.program}
                    </dd>
                  </div>
                  <div className="flex items-center gap-3.5 text-[#475569]">
                    <MapPin
                      className="h-4 w-4 shrink-0 text-[#2563eb]"
                      aria-hidden="true"
                    />
                    <dt className="sr-only">Institusi</dt>
                    <dd>{STUDENT_PROFILE.institution}</dd>
                  </div>
                  <div className="flex items-center gap-3.5 text-[#475569]">
                    <Layers3
                      className="h-4 w-4 shrink-0 text-[#2563eb]"
                      aria-hidden="true"
                    />
                    <dt className="sr-only">Mata Kuliah</dt>
                    <dd>
                      {STUDENT_PROFILE.courseName} ({STUDENT_PROFILE.schedule})
                    </dd>
                  </div>
                </dl>
              </aside>
            </Reveal>
          </section>

          {/* APPLICATION DIRECTORY */}
          <ApplicationDirectory />

          {/* SYSTEM CONNECTIVITY STRIP */}
          <section
            aria-label="Status koneksi sistem"
            className="py-12 sm:py-16"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <DbHealthStatus />
            </div>
          </section>
        </main>

        {/* FOOTER */}
        <footer className="border-t border-[#e2e8f0] bg-white">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="grid gap-10 border-b border-[#f1f5f9] pb-10 md:grid-cols-12">
              <div className="space-y-3 md:col-span-5">
                <div className="flex items-center gap-2.5">
                  <PortalLogo className="h-8 w-8 shrink-0" />
                  <span className="text-base font-semibold text-[#0f172a]">
                    Portal Tugas ATI
                  </span>
                </div>
                <p className="max-w-sm text-sm leading-relaxed text-[#475569]">
                  {STUDENT_PROFILE.name} · {STUDENT_PROFILE.program} ·{" "}
                  {STUDENT_PROFILE.institution}
                </p>
              </div>

              <div className="space-y-3 md:col-span-4">
                <p className="font-mono text-xs font-medium text-[#64748b]">
                  MODUL AKTIF
                </p>
                <ul className="grid grid-cols-2 gap-y-2 text-sm text-[#475569]">
                  {activeModules.map((mod) => (
                    <li key={mod.slug}>
                      <Link
                        href={mod.href}
                        className="transition-colors hover:text-[#2563eb]"
                      >
                        {mod.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3 md:col-span-3">
                <p className="font-mono text-xs font-medium text-[#64748b]">
                  INFRASTRUKTUR
                </p>
                <p className="text-sm leading-relaxed text-[#475569]">
                  Next.js App Router, TypeScript, Tailwind CSS, Supabase PostgreSQL, dan Vercel.
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col justify-between gap-2 text-xs text-[#64748b] sm:flex-row">
              <p>
                © {new Date().getFullYear()} Portal Tugas ATI ·{" "}
                {STUDENT_PROFILE.institution}
              </p>
              <p className="font-mono">Modular Monolith · Geist Sans</p>
            </div>
          </div>
        </footer>
      </div>
    </SmoothScrollProvider>
  );
}
