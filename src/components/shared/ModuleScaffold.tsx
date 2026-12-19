"use client";

import { useState } from "react";
import { BackToPortal } from "@/components/shared/BackToPortal";
import type { CourseTask } from "@/config/tasks";
import { TASK_STATUS_LABEL } from "@/config/tasks";

interface ModuleScaffoldProps {
  task: CourseTask;
  plannedPages: string[];
  nextSteps: string[];
}

type ApiCheckState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "success"; payload: string }
  | { kind: "error"; message: string };

export function ModuleScaffold({
  task,
  plannedPages,
  nextSteps,
}: ModuleScaffoldProps) {
  const [apiState, setApiState] = useState<ApiCheckState>({ kind: "idle" });

  async function handleTestApi() {
    if (!task.apiBase) return;
    setApiState({ kind: "loading" });
    try {
      const response = await fetch(task.apiBase, { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) {
        setApiState({
          kind: "error",
          message:
            typeof data?.message === "string"
              ? data.message
              : `HTTP ${response.status}`,
        });
        return;
      }
      setApiState({
        kind: "success",
        payload: JSON.stringify(data, null, 2),
      });
    } catch {
      setApiState({
        kind: "error",
        message: `Gagal memanggil ${task.apiBase}.`,
      });
    }
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#0f172a]">
      <BackToPortal moduleName={task.title} moduleNumber={task.number} />

      <main className="mx-auto w-full max-w-5xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
        <div className="space-y-3 border-b border-[#e2e8f0] pb-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-xs font-medium text-[#64748b]">
              Modul {task.number}
            </span>
            <span className="rounded-lg bg-[#eff6ff] px-2.5 py-1 text-xs font-medium text-[#1d4ed8]">
              {TASK_STATUS_LABEL[task.status]}
            </span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-[#0f172a] sm:text-4xl">
            {task.title}
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-[#475569]">
            {task.summary}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <section
            aria-labelledby="arsitektur-modul-heading"
            className="space-y-4 rounded-2xl border border-[#e2e8f0] bg-white p-6"
          >
            <h2
              id="arsitektur-modul-heading"
              className="text-base font-semibold text-[#0f172a]"
            >
              Struktur Modul
            </h2>
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-xs font-medium text-[#64748b]">
                  Route Halaman
                </dt>
                <dd className="mt-0.5 font-mono text-[#0f172a]">{task.href}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#64748b]">
                  Direktori Modul
                </dt>
                <dd className="mt-0.5 font-mono text-[#0f172a]">
                  src/modules/{task.slug}/
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#64748b]">
                  Endpoint API
                </dt>
                <dd className="mt-0.5 font-mono text-[#0f172a]">
                  {task.apiBase ?? "Belum ditentukan"}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#64748b]">
                  Tabel Supabase
                </dt>
                <dd className="mt-0.5 font-mono text-[#0f172a]">
                  {task.tables.length > 0
                    ? task.tables.join(", ")
                    : "Belum ada tabel khusus"}
                </dd>
              </div>
            </dl>
          </section>

          <section
            aria-labelledby="cakupan-halaman-heading"
            className="space-y-4 rounded-2xl border border-[#e2e8f0] bg-white p-6"
          >
            <h2
              id="cakupan-halaman-heading"
              className="text-base font-semibold text-[#0f172a]"
            >
              Cakupan Fitur (sesuai system.md)
            </h2>
            <ul className="space-y-2.5 text-sm text-[#475569]">
              {plannedPages.map((page) => (
                <li key={page} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2563eb]"
                  />
                  <span>{page}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section
          aria-labelledby="langkah-lanjut-heading"
          className="space-y-3 rounded-2xl border border-[#e2e8f0] bg-white p-6"
        >
          <h2
            id="langkah-lanjut-heading"
            className="text-base font-semibold text-[#0f172a]"
          >
            Rencana Implementasi Berikutnya
          </h2>
          <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-[#475569]">
            {nextSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>

        {task.apiBase && (
          <section
            aria-labelledby="uji-api-heading"
            className="space-y-4 rounded-2xl border border-[#e2e8f0] bg-white p-6"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2
                  id="uji-api-heading"
                  className="text-base font-semibold text-[#0f172a]"
                >
                  Uji Starter API Route
                </h2>
                <p className="text-sm text-[#475569]">
                  Verifikasi endpoint{" "}
                  <code className="font-mono text-xs text-[#0f172a]">
                    {task.apiBase}
                  </code>{" "}
                  merespons dengan normal.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleTestApi()}
                disabled={apiState.kind === "loading"}
                className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-[10px] bg-[#2563eb] px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-[#1d4ed8] disabled:opacity-50"
              >
                {apiState.kind === "loading"
                  ? "Memanggil API..."
                  : "Tes GET Endpoint"}
              </button>
            </div>

            {apiState.kind === "success" && (
              <pre className="overflow-x-auto rounded-[10px] border border-[#e2e8f0] bg-[#f1f5f9] p-4 font-mono text-xs text-[#0f172a]">
                {apiState.payload}
              </pre>
            )}

            {apiState.kind === "error" && (
              <p className="rounded-[10px] border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2.5 text-sm text-[#b91c1c]">
                {apiState.message}
              </p>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
