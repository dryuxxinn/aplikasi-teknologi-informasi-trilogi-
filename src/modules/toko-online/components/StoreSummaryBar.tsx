import { Gamepad2, Package, ReceiptText, Wallet } from "lucide-react";
import type { StoreSummary } from "../types";
import { formatRupiah } from "./ProductDetailModal";

interface StoreSummaryBarProps {
  summary: StoreSummary;
  loading: boolean;
}

export function StoreSummaryBar({ summary, loading }: StoreSummaryBarProps) {
  return (
    <section
      aria-label="Ringkasan data SIN STORE"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      <div className="rounded-2xl border border-[#e4e4e7] bg-white p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-[#71717a]">Total Katalog</p>
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#eaf2fc] text-[#3478c8]">
            <Gamepad2 className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-2 text-2xl font-bold text-[#18181b]">
          {loading ? "..." : `${summary.totalProducts} Produk`}
        </p>
        <p className="mt-1 text-xs text-[#52525b]">
          {loading
            ? "Memuat kategori..."
            : `${summary.gamingGearCount} Alat Gaming · ${summary.topUpCount} Top Up`}
        </p>
      </div>

      <div className="rounded-2xl border border-[#e4e4e7] bg-white p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-[#71717a]">Total Stok Siap</p>
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#e0f2fe] text-[#0369a1]">
            <Package className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-2 text-2xl font-bold text-[#18181b]">
          {loading ? "..." : `${summary.totalStock} Unit`}
        </p>
        <p className="mt-1 text-xs text-[#52525b]">
          Akumulasi stok aktif di Supabase
        </p>
      </div>

      <div className="rounded-2xl border border-[#e4e4e7] bg-white p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-[#71717a]">Total Pesanan</p>
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#f1f5f4] text-[#18181b]">
            <ReceiptText className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-2 text-2xl font-bold text-[#18181b]">
          {loading ? "..." : `${summary.totalOrders} Transaksi`}
        </p>
        <p className="mt-1 text-xs text-[#52525b]">
          {loading
            ? "Memeriksa status..."
            : `${summary.pendingOrders} menunggu pembayaran`}
        </p>
      </div>

      <div className="rounded-2xl border border-[#e4e4e7] bg-white p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-[#71717a]">Total Penjualan</p>
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#dcfce7] text-[#15803d]">
            <Wallet className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-2 text-2xl font-bold text-[#18181b]">
          {loading ? "..." : formatRupiah(summary.totalRevenue)}
        </p>
        <p className="mt-1 text-xs text-[#52525b]">
          Pesanan aktif (di luar dibatalkan)
        </p>
      </div>
    </section>
  );
}
