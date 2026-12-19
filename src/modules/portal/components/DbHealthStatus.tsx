"use client";

import { useCallback, useEffect, useState } from "react";
import { Database, RefreshCw } from "lucide-react";

type HealthState =
  | { kind: "loading" }
  | { kind: "connected"; message: string }
  | { kind: "unconfigured"; message: string }
  | { kind: "error"; message: string };

export function DbHealthStatus() {
  const [state, setState] = useState<HealthState>({ kind: "loading" });

  const checkHealth = useCallback(async () => {
    setState({ kind: "loading" });
    try {
      const response = await fetch("/api/health", { cache: "no-store" });
      const data = (await response.json()) as { status?: string; message?: string };

      if (response.ok && data.status === "connected") {
        setState({
          kind: "connected",
          message: data.message ?? "Koneksi ke Supabase REST API aktif.",
        });
        return;
      }

      if (data.status === "unconfigured") {
        setState({
          kind: "unconfigured",
          message:
            data.message ??
            "NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY belum diisi di .env.local.",
        });
        return;
      }

      setState({
        kind: "error",
        message: data.message ?? "Gagal memeriksa koneksi Supabase.",
      });
    } catch {
      setState({
        kind: "error",
        message: "Tidak dapat menghubungi endpoint /api/health.",
      });
    }
  }, []);

  useEffect(() => {
    void checkHealth();
  }, [checkHealth]);

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-[#e2e8f0] bg-white px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3.5 sm:items-center">
        <div
          aria-hidden="true"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f1f5f9] text-[#0f172a]"
        >
          <Database className="h-5 w-5" />
        </div>
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-sm font-semibold text-[#0f172a]">
              Koneksi Backend Supabase
            </span>
            {state.kind === "loading" && (
              <span className="rounded-md bg-[#f1f5f9] px-2 py-0.5 text-xs font-medium text-[#475569]">
                Memeriksa...
              </span>
            )}
            {state.kind === "connected" && (
              <span className="rounded-md bg-[#dcfce7] px-2 py-0.5 text-xs font-medium text-[#15803d]">
                Terhubung
              </span>
            )}
            {state.kind === "unconfigured" && (
              <span className="rounded-md bg-[#fef3c7] px-2 py-0.5 text-xs font-medium text-[#b45309]">
                Belum Dikonfigurasi
              </span>
            )}
            {state.kind === "error" && (
              <span className="rounded-md bg-[#fee2e2] px-2 py-0.5 text-xs font-medium text-[#b91c1c]">
                Koneksi Gagal
              </span>
            )}
          </div>
          <p className="text-sm text-[#475569]">
            {state.kind === "loading"
              ? "Sedang mengecek endpoint /api/health..."
              : state.message}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => void checkHealth()}
        disabled={state.kind === "loading"}
        className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-[10px] border border-[#e2e8f0] bg-[#f8fafc] px-4 py-2 text-sm font-medium text-[#0f172a] transition-colors duration-150 hover:border-[#bfdbfe] hover:bg-[#eff6ff] hover:text-[#2563eb] disabled:opacity-50"
      >
        <RefreshCw className="h-4 w-4" aria-hidden="true" />
        <span>{state.kind === "loading" ? "Mengecek..." : "Cek Koneksi"}</span>
      </button>
    </div>
  );
}
