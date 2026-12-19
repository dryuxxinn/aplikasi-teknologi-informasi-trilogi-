"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  Boxes,
  Building2,
  Layers,
  ShoppingBag,
  Ticket,
} from "lucide-react";
import {
  COURSE_TASKS,
  TASK_STATUS_LABEL,
  type TaskIconKey,
  type TaskStatus,
} from "@/config/tasks";

type FilterOption = "all" | TaskStatus;

function TaskIcon({ icon }: { icon: TaskIconKey }) {
  const cls = "h-5 w-5 transition-colors duration-200";
  switch (icon) {
    case "building":
      return <Building2 className={cls} aria-hidden="true" />;
    case "shopping-bag":
      return <ShoppingBag className={cls} aria-hidden="true" />;
    case "boxes":
      return <Boxes className={cls} aria-hidden="true" />;
    case "book-open":
      return <BookOpen className={cls} aria-hidden="true" />;
    case "ticket":
      return <Ticket className={cls} aria-hidden="true" />;
    case "layers":
      return <Layers className={cls} aria-hidden="true" />;
  }
}

const STATUS_CLASS: Record<TaskStatus, string> = {
  completed: "bg-[#dcfce7] text-[#15803d]",
  development: "bg-[#eff6ff] text-[#1d4ed8]",
  "coming-soon": "bg-[#f1f5f9] text-[#64748b]",
};

export function ApplicationDirectory() {
  const [filter, setFilter] = useState<FilterOption>("all");

  const filteredTasks = COURSE_TASKS.filter((task) =>
    filter === "all" ? true : task.status === filter
  );

  const filterButtons: { value: FilterOption; label: string }[] = [
    { value: "all", label: "Semua" },
    { value: "completed", label: "Selesai" },
    { value: "development", label: "Pengembangan" },
    { value: "coming-soon", label: "Segera Hadir" },
  ];

  return (
    <section
      id="modules"
      aria-labelledby="directory-heading"
      className="border-y border-[#e2e8f0] bg-white py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3">
            <p className="font-mono text-xs font-medium tracking-wider text-[#2563eb]">
              APPLICATION DIRECTORY
            </p>
            <h2
              id="directory-heading"
              className="text-3xl font-bold tracking-[-0.02em] text-[#0f172a] sm:text-4xl"
            >
              Direktori Modul Aplikasi
            </h2>
            <p className="max-w-2xl text-base leading-relaxed text-[#475569]">
              Setiap tugas dibangun sebagai modul independen dengan route, komponen, dan tabel database sendiri di bawah satu deployment Next.js.
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter status modul"
            className="inline-flex flex-wrap gap-1 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-1"
          >
            {filterButtons.map((btn) => {
              const active = filter === btn.value;
              return (
                <button
                  key={btn.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(btn.value)}
                  className={`min-h-10 rounded-[8px] px-3.5 py-1.5 text-sm font-medium transition-colors duration-150 ${
                    active
                      ? "bg-[#0f172a] text-white"
                      : "text-[#475569] hover:bg-white hover:text-[#0f172a]"
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
        </div>

        {filteredTasks.length === 0 ? (
          <div className="rounded-2xl border border-[#e2e8f0] bg-[#f8fafc] p-12 text-center">
            <p className="text-base font-medium text-[#0f172a]">
              Tidak ada modul pada kategori filter ini.
            </p>
            <button
              type="button"
              onClick={() => setFilter("all")}
              className="mt-4 inline-flex min-h-11 items-center rounded-[10px] bg-[#2563eb] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1d4ed8]"
            >
              Tampilkan Semua Modul
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {filteredTasks.map((task) => (
              <article
                key={task.slug}
                className="group flex flex-col justify-between rounded-2xl border border-[#e2e8f0] bg-[#f8fafc]/60 p-7 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#2563eb]/40 hover:bg-white hover:shadow-[0_14px_34px_-16px_rgba(15,23,42,0.16)]"
              >
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-[#e2e8f0] bg-white text-[#0f172a] transition-colors duration-200 group-hover:border-[#bfdbfe] group-hover:bg-[#eff6ff] group-hover:text-[#2563eb]">
                      <TaskIcon icon={task.icon} />
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs font-medium text-[#64748b]">
                        {task.number}
                      </span>
                      <span
                        className={`rounded-md px-2.5 py-1 text-xs font-medium ${STATUS_CLASS[task.status]}`}
                      >
                        {TASK_STATUS_LABEL[task.status]}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <h3 className="text-xl font-semibold tracking-[-0.01em] text-[#0f172a]">
                      {task.title}
                    </h3>
                    <p className="text-[15px] leading-relaxed text-[#475569]">
                      {task.summary}
                    </p>
                  </div>
                </div>

                <div className="mt-8 space-y-4 border-t border-[#e2e8f0] pt-5">
                  <div className="flex items-center justify-between font-mono text-xs text-[#64748b]">
                    <span>{task.href}</span>
                    <span>
                      {task.tables.length > 0
                        ? `${task.tables.length} tabel`
                        : "Placeholder"}
                    </span>
                  </div>

                  <Link
                    href={task.href}
                    className={`inline-flex min-h-11 w-full items-center justify-between rounded-[10px] px-4 py-2.5 text-sm font-medium transition-colors duration-150 ${
                      task.status === "completed"
                        ? "bg-[#2563eb] text-white hover:bg-[#1d4ed8]"
                        : task.status === "development"
                          ? "border border-[#cbd5e1] bg-white text-[#0f172a] hover:border-[#2563eb] hover:text-[#2563eb]"
                          : "border border-dashed border-[#cbd5e1] bg-white text-[#64748b] hover:border-[#94a3b8] hover:text-[#0f172a]"
                    }`}
                  >
                    <span>
                      {task.status === "coming-soon"
                        ? "Lihat Slot Tugas Lain"
                        : `Buka ${task.title}`}
                    </span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
