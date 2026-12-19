"use client";

import { Check, Clock } from "lucide-react";
import type { PricelistPackage } from "../data";

interface PricelistSectionProps {
  packages: PricelistPackage[];
}

export function PricelistSection({ packages }: PricelistSectionProps) {
  function handleSelectPackage(pkg: PricelistPackage) {
    window.dispatchEvent(
      new CustomEvent("singroup:select-package", {
        detail: { name: pkg.name, price: pkg.price, code: pkg.code },
      })
    );
    const contactEl = document.getElementById("kontak");
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <section
      id="pricelist"
      aria-labelledby="pricelist-heading"
      className="bg-[#f8faf9] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="space-y-2 lg:col-span-7">
            <p className="font-mono text-xs text-[#3478c8]">
              03 / PRICELIST PEMBUATAN WEBSITE
            </p>
            <h2
              id="pricelist-heading"
              className="text-3xl font-bold leading-tight tracking-tight text-[#18181b] sm:text-4xl"
            >
              Estimasi biaya yang transparan sesuai skala kebutuhan.
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-[#52525b] lg:col-span-5">
            Pilih paket di bawah untuk mengisi formulir konsultasi secara otomatis. Biaya akhir disesuaikan setelah pemetaan fitur secara rinci.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {packages.map((pkg) => (
            <article
              key={pkg.id}
              className="flex flex-col justify-between rounded-2xl border border-[#e4e4e7] bg-white p-6 transition-all duration-200 hover:border-[#3478c8]/40 hover:shadow-[0_10px_28px_-14px_rgba(16,36,58,0.14)] sm:p-8"
            >
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#3478c8]">
                    {pkg.code}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#eaf2f9] px-2.5 py-1 text-xs font-medium text-[#10243a]">
                    <Clock
                      className="h-3.5 w-3.5 text-[#3478c8]"
                      aria-hidden="true"
                    />
                    <span>{pkg.estimate}</span>
                  </span>
                </div>

                <div className="space-y-2 border-b border-[#f1f5f4] pb-6">
                  <h3 className="text-xl font-bold text-[#18181b]">
                    {pkg.name}
                  </h3>
                  <p className="text-3xl font-bold tracking-tight text-[#18181b]">
                    {pkg.price}
                  </p>
                  <p className="text-sm leading-relaxed text-[#52525b]">
                    {pkg.idealFor}
                  </p>
                </div>

                <ul className="space-y-3 text-sm text-[#52525b]">
                  {pkg.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#3478c8]"
                        aria-hidden="true"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-4">
                <button
                  type="button"
                  onClick={() => handleSelectPackage(pkg)}
                  className="inline-flex min-h-12 w-full items-center justify-center rounded-[10px] bg-[#3478c8] px-5 py-3 text-sm font-medium text-white transition-colors duration-200 hover:bg-[#2864ad]"
                >
                  Pilih Paket {pkg.code}
                </button>
              </div>
            </article>
          ))}
        </div>

        <p className="text-xs text-[#71717a]">
          Catatan: Harga di atas merupakan estimasi awal dan belum termasuk biaya langganan domain atau server cloud pihak ketiga (jika memilih paket berbayar).
        </p>
      </div>
    </section>
  );
}
