import type { SingroupService } from "../data";

interface ServicesShowcaseProps {
  services: SingroupService[];
}

export function ServicesShowcase({ services }: ServicesShowcaseProps) {
  return (
    <div className="space-y-10">
      {services.map((service, index) => {
        const isReversed = index % 2 === 1;
        return (
          <article
            key={service.code}
            className="grid gap-8 overflow-hidden rounded-2xl border border-[#e4e4e7] bg-[#f8faf9] p-5 sm:p-8 lg:grid-cols-12 lg:items-center"
          >
            <div
              className={`overflow-hidden rounded-xl border border-[#e4e4e7] bg-[#f1f5f4] lg:col-span-5 ${
                isReversed ? "lg:order-2" : ""
              }`}
            >
              <img
                src={service.image}
                alt={service.imageAlt}
                width={800}
                height={600}
                loading="lazy"
                className="aspect-[4/3] h-auto w-full object-cover"
              />
            </div>

            <div
              className={`space-y-5 lg:col-span-7 ${
                isReversed ? "lg:order-1 lg:pr-4" : "lg:pl-4"
              }`}
            >
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-xs font-semibold text-[#3478c8]">
                  {service.code}
                </span>
                <span className="rounded-lg bg-[#eaf2f9] px-2.5 py-1 font-mono text-[11px] font-medium text-[#10243a]">
                  {service.category}
                </span>
              </div>

              <h3 className="text-2xl font-bold tracking-tight text-[#18181b] sm:text-3xl">
                {service.title}
              </h3>

              <p className="text-sm leading-relaxed text-[#52525b] sm:text-base">
                {service.detail}
              </p>

              <dl className="grid gap-4 border-t border-[#e4e4e7] pt-5 text-sm sm:grid-cols-2">
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-[#71717a]">
                    Keluaran Utama
                  </dt>
                  <dd className="mt-1 text-[#18181b]">{service.deliverable}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-[#71717a]">
                    Teknologi
                  </dt>
                  <dd className="mt-1 font-mono text-xs text-[#52525b]">
                    {service.stack}
                  </dd>
                </div>
              </dl>
            </div>
          </article>
        );
      })}
    </div>
  );
}
