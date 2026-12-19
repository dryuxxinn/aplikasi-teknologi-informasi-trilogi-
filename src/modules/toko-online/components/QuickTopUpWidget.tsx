"use client";

import { useState, type FormEvent } from "react";
import { Zap } from "lucide-react";
import type { ShopProduct } from "../types";
import { formatRupiah } from "./ProductDetailModal";

interface QuickTopUpWidgetProps {
  topUpProducts: ShopProduct[];
  onOrderComplete: () => Promise<void>;
  onOpenOrders: () => void;
}

export function QuickTopUpWidget({
  topUpProducts,
  onOrderComplete,
  onOpenOrders,
}: QuickTopUpWidgetProps) {
  const [selectedId, setSelectedId] = useState<string>(
    topUpProducts[0]?.id ?? ""
  );
  const [customerName, setCustomerName] = useState("");
  const [gameId, setGameId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (topUpProducts.length === 0) return null;

  const activeProduct =
    topUpProducts.find((p) => p.id === selectedId) ?? topUpProducts[0];

  async function handleQuickOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!activeProduct || activeProduct.stock <= 0) {
      setError("Stok paket top up sedang habis.");
      return;
    }

    if (!customerName.trim() || !gameId.trim()) {
      setError("Nama pemesan dan Game ID / Riot ID wajib diisi.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/toko-online/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: `${customerName.trim()} (Game ID: ${gameId.trim()})`,
          items: [{ productId: activeProduct.id, quantity: 1 }],
        }),
      });

      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Gagal memproses pesanan top up.");
        return;
      }

      setCustomerName("");
      setGameId("");
      setSuccessMsg(
        `Top Up "${activeProduct.name}" berhasil dicatat di Supabase.`
      );
      await onOrderComplete();
    } catch {
      setError("Koneksi gagal saat memproses top up.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      aria-labelledby="quick-topup-heading"
      className="rounded-2xl border border-[#bae6fd] bg-white p-6 sm:p-8"
    >
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#e0f2fe] text-[#0369a1]">
              <Zap className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="font-mono text-xs font-medium text-[#0369a1]">
              QUICK TOP UP GAME
            </span>
          </div>

          <div className="space-y-1">
            <h2
              id="quick-topup-heading"
              className="text-2xl font-bold tracking-tight text-[#18181b]"
            >
              Isi saldo game langsung tanpa ribet.
            </h2>
            <p className="text-sm text-[#52525b]">
              Pilih nominal di bawah, masukkan Game ID, lalu checkout langsung ke database pesanan.
            </p>
          </div>

          <div
            role="radiogroup"
            aria-label="Pilih paket top up game"
            className="grid gap-3 sm:grid-cols-3"
          >
            {topUpProducts.map((pkg) => {
              const isSelected = activeProduct?.id === pkg.id;
              return (
                <button
                  key={pkg.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={pkg.stock <= 0}
                  onClick={() => {
                    setSelectedId(pkg.id);
                    setError(null);
                    setSuccessMsg(null);
                  }}
                  className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition-all duration-150 disabled:opacity-45 ${
                    isSelected
                      ? "border-[#3478c8] bg-[#eaf2fc]"
                      : "border-[#e4e4e7] bg-[#f8faf9] hover:border-[#bfdbfe]"
                  }`}
                >
                  <span className="text-xs font-semibold leading-snug text-[#18181b]">
                    {pkg.name.replace(/^Top Up\s+/i, "")}
                  </span>
                  <div className="mt-3 flex items-baseline justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#3478c8]">
                      {formatRupiah(pkg.price)}
                    </span>
                    <span className="font-mono text-[10px] text-[#71717a]">
                      Stok {pkg.stock}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <form
          onSubmit={handleQuickOrder}
          noValidate
          className="space-y-4 rounded-xl border border-[#e4e4e7] bg-[#f8faf9] p-5 lg:col-span-5"
        >
          <div className="flex items-baseline justify-between gap-2 border-b border-[#e4e4e7] pb-3">
            <span className="text-xs font-medium text-[#52525b]">
              Paket dipilih
            </span>
            <span className="font-mono text-sm font-bold text-[#18181b]">
              {activeProduct ? formatRupiah(activeProduct.price) : "-"}
            </span>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="quick-topup-name"
              className="block text-xs font-medium text-[#52525b]"
            >
              Nama Pemesan
            </label>
            <input
              id="quick-topup-name"
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Nama Anda"
              className="min-h-11 w-full rounded-[10px] border border-[#e4e4e7] bg-white px-3.5 py-2 text-sm text-[#18181b] placeholder:text-[#71717a]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="quick-topup-uid"
              className="block text-xs font-medium text-[#52525b]"
            >
              Game ID / Riot ID / Zone ID
            </label>
            <input
              id="quick-topup-uid"
              type="text"
              required
              value={gameId}
              onChange={(e) => setGameId(e.target.value)}
              placeholder="Contoh: Bergas#ID1 atau 12345678 (2024)"
              className="min-h-11 w-full rounded-[10px] border border-[#e4e4e7] bg-white px-3.5 py-2 font-mono text-xs text-[#18181b] placeholder:text-[#71717a]"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-[10px] border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-xs text-[#b91c1c]"
            >
              {error}
            </p>
          )}

          {successMsg && (
            <div
              role="status"
              className="space-y-2 rounded-[10px] border border-[#bbf7d0] bg-[#dcfce7] px-3 py-2.5 text-xs text-[#15803d]"
            >
              <p>{successMsg}</p>
              <button
                type="button"
                onClick={onOpenOrders}
                className="font-semibold underline underline-offset-2"
              >
                Lihat di Riwayat Pesanan
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || !activeProduct || activeProduct.stock <= 0}
            className="inline-flex min-h-11 w-full items-center justify-center rounded-[10px] bg-[#3478c8] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#2864ad] disabled:opacity-50"
          >
            {submitting ? "Memproses Top Up..." : "Checkout Top Up Sekarang"}
          </button>
        </form>
      </div>
    </section>
  );
}
