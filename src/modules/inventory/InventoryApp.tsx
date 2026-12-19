"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  History,
  LayoutDashboard,
  Menu,
  Package,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { InventoryLogo } from "@/components/shared/BrandLogos";

interface InvItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  updated_at: string;
}

interface InvMovement {
  id: string;
  item_id: string;
  type: "IN" | "OUT";
  quantity: number;
  note: string | null;
  created_at: string;
  item?: {
    sku: string;
    name: string;
    unit: string;
  } | null;
}

interface InvMetrics {
  totalProducts: number;
  totalStockUnits: number;
  lowStockCount: number;
  outOfStockCount: number;
  lowStockThreshold: number;
}

type ActiveSection = "overview" | "products" | "stock-in" | "stock-out" | "history";

const EMPTY_METRICS: InvMetrics = {
  totalProducts: 0,
  totalStockUnits: 0,
  lowStockCount: 0,
  outOfStockCount: 0,
  lowStockThreshold: 5,
};

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function StockStatusBadge({
  quantity,
  threshold,
}: {
  quantity: number;
  threshold: number;
}) {
  if (quantity === 0) {
    return (
      <span className="inline-flex items-center rounded-md bg-[#fee2e2] px-2.5 py-0.5 text-xs font-medium text-[#d04444]">
        Habis (0)
      </span>
    );
  }
  if (quantity <= threshold) {
    return (
      <span className="inline-flex items-center rounded-md bg-[#fef3c7] px-2.5 py-0.5 text-xs font-medium text-[#b45309]">
        Stok Menipis
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-md bg-[#dcfce7] px-2.5 py-0.5 text-xs font-medium text-[#16865b]">
      Tersedia
    </span>
  );
}

export function InventoryApp() {
  const [section, setSection] = useState<ActiveSection>("overview");
  const [mobileOpen, setMobileOpen] = useState(false);

  const [items, setItems] = useState<InvItem[]>([]);
  const [movements, setMovements] = useState<InvMovement[]>([]);
  const [metrics, setMetrics] = useState<InvMetrics>(EMPTY_METRICS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [stockFilter, setStockFilter] = useState<"all" | "low" | "out">("all");
  const [historyTypeFilter, setHistoryTypeFilter] = useState<"all" | "IN" | "OUT">("all");

  // Add Product Form
  const [sku, setSku] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [unit, setUnit] = useState("unit");
  const [initialQty, setInitialQty] = useState("0");
  const [creating, setCreating] = useState(false);
  const [productFeedback, setProductFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  // Stock In / Out Form
  const [txItemId, setTxItemId] = useState("");
  const [txQty, setTxQty] = useState("1");
  const [txNote, setTxNote] = useState("");
  const [txSubmitting, setTxSubmitting] = useState(false);
  const [txFeedback, setTxFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  // Confirm Delete Modal
  const [deleteTarget, setDeleteTarget] = useState<InvItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchInventory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/inventory", { cache: "no-store" });
      const data = (await response.json()) as {
        items?: InvItem[];
        movements?: InvMovement[];
        metrics?: InvMetrics;
        error?: string;
      };

      if (!response.ok) {
        setError(data.error ?? "Gagal memuat data inventaris.");
        return;
      }

      const loadedItems = data.items ?? [];
      setItems(loadedItems);
      setMovements(data.movements ?? []);
      setMetrics(data.metrics ?? EMPTY_METRICS);
      if (loadedItems.length > 0) {
        setTxItemId((prev) => prev || loadedItems[0].id);
      }
    } catch {
      setError("Tidak dapat menghubungi endpoint /api/inventory.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchInventory();
  }, [fetchInventory]);

  useEffect(() => {
    if (!deleteTarget && !mobileOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setDeleteTarget(null);
        setMobileOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [deleteTarget, mobileOpen]);

  async function handleSeed() {
    setSeeding(true);
    setError(null);
    try {
      const response = await fetch("/api/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "seed" }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Gagal mengisi data contoh.");
        return;
      }
      await fetchInventory();
    } catch {
      setError("Gagal menghubungi server saat mengisi data contoh.");
    } finally {
      setSeeding(false);
    }
  }

  async function handleCreateProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProductFeedback(null);

    if (!sku.trim() || !name.trim() || !category.trim()) {
      setProductFeedback({
        type: "error",
        text: "SKU, nama barang, dan kategori wajib diisi.",
      });
      return;
    }

    setCreating(true);
    try {
      const response = await fetch("/api/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_item",
          sku: sku.trim(),
          name: name.trim(),
          category: category.trim(),
          unit: unit.trim() || "pcs",
          quantity: Number(initialQty),
        }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setProductFeedback({
          type: "error",
          text: data.error ?? "Gagal menambahkan barang.",
        });
        return;
      }

      setSku("");
      setName("");
      setCategory("");
      setUnit("unit");
      setInitialQty("0");
      setProductFeedback({
        type: "success",
        text: "Barang baru berhasil dicatat ke Supabase.",
      });
      await fetchInventory();
    } catch {
      setProductFeedback({
        type: "error",
        text: "Koneksi gagal saat menyimpan barang.",
      });
    } finally {
      setCreating(false);
    }
  }

  async function handleRecordMovement(
    event: FormEvent<HTMLFormElement>,
    type: "IN" | "OUT"
  ) {
    event.preventDefault();
    setTxFeedback(null);

    if (!txItemId) {
      setTxFeedback({ type: "error", text: "Pilih barang terlebih dahulu." });
      return;
    }

    const qtyNum = Number(txQty);
    if (!Number.isFinite(qtyNum) || qtyNum <= 0) {
      setTxFeedback({
        type: "error",
        text: "Kuantitas harus lebih dari 0.",
      });
      return;
    }

    setTxSubmitting(true);
    try {
      const response = await fetch("/api/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "movement",
          item_id: txItemId,
          type,
          quantity: qtyNum,
          note: txNote.trim(),
        }),
      });
      const data = (await response.json()) as {
        error?: string;
        newQuantity?: number;
      };
      if (!response.ok) {
        setTxFeedback({
          type: "error",
          text: data.error ?? "Gagal mencatat transaksi stok.",
        });
        return;
      }

      setTxQty("1");
      setTxNote("");
      setTxFeedback({
        type: "success",
        text: `Transaksi ${type === "IN" ? "Stok Masuk" : "Stok Keluar"} berhasil dicatat. Stok terbaru: ${data.newQuantity}.`,
      });
      await fetchInventory();
    } catch {
      setTxFeedback({
        type: "error",
        text: "Gagal menghubungi server saat mencatat transaksi.",
      });
    } finally {
      setTxSubmitting(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const response = await fetch(
        `/api/inventory?id=${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" }
      );
      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        setError(data.error ?? "Gagal menghapus barang.");
      } else {
        setDeleteTarget(null);
        await fetchInventory();
      }
    } catch {
      setError("Gagal menghubungi server saat menghapus barang.");
    } finally {
      setDeleting(false);
    }
  }

  const alertItems = useMemo(
    () => items.filter((item) => item.quantity <= metrics.lowStockThreshold),
    [items, metrics.lowStockThreshold]
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (
        stockFilter === "low" &&
        !(item.quantity > 0 && item.quantity <= metrics.lowStockThreshold)
      ) {
        return false;
      }
      if (stockFilter === "out" && item.quantity !== 0) {
        return false;
      }
      if (!q) return true;
      return (
        item.sku.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [items, searchQuery, stockFilter, metrics.lowStockThreshold]);

  const filteredMovements = useMemo(() => {
    if (historyTypeFilter === "all") return movements;
    return movements.filter((m) => m.type === historyTypeFilter);
  }, [movements, historyTypeFilter]);

  const selectedTxItem = items.find((i) => i.id === txItemId) ?? null;

  const navItems: {
    id: ActiveSection;
    label: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: "overview",
      label: "Overview",
      icon: <LayoutDashboard className="h-4 w-4" aria-hidden="true" />,
    },
    {
      id: "products",
      label: "Data Barang",
      icon: <Package className="h-4 w-4" aria-hidden="true" />,
    },
    {
      id: "stock-in",
      label: "Stock In (Masuk)",
      icon: <ArrowDownLeft className="h-4 w-4" aria-hidden="true" />,
    },
    {
      id: "stock-out",
      label: "Stock Out (Keluar)",
      icon: <ArrowUpRight className="h-4 w-4" aria-hidden="true" />,
    },
    {
      id: "history",
      label: "Stock History",
      icon: <History className="h-4 w-4" aria-hidden="true" />,
    },
  ];

  const activeTitle =
    navItems.find((n) => n.id === section)?.label ?? "Overview";

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#111c2e] text-[#f5f7fa]">
      <div className="space-y-6 p-5">
        <div className="flex items-center gap-3 border-b border-white/10 pb-5">
          <InventoryLogo className="h-9 w-9 shrink-0" />
          <div>
            <p className="text-sm font-bold tracking-tight text-white">
              SIN Inventory
            </p>
            <p className="font-mono text-[11px] text-[#94a3b8]">
              Modul 03 · Operations
            </p>
          </div>
        </div>

        <nav aria-label="Navigasi Inventory" className="space-y-1">
          {navItems.map((item) => {
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? "page" : undefined}
                onClick={() => {
                  setSection(item.id);
                  setTxFeedback(null);
                  setMobileOpen(false);
                }}
                className={`flex min-h-11 w-full items-center gap-3 rounded-[10px] px-3.5 py-2.5 text-sm font-medium transition-colors duration-150 ${
                  active
                    ? "bg-[#eaf2fc] text-[#111c2e]"
                    : "text-[#cbd5e1] hover:bg-white/10 hover:text-white"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-white/10 p-4">
        <Link
          href="/"
          className="flex min-h-11 items-center gap-2.5 rounded-[10px] px-3 py-2 text-xs font-medium text-[#cbd5e1] transition-colors hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Portal ATI</span>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#f5f7fa] text-[#182230]">
      {/* Desktop Sidebar (248px per 03-inventory/DESIGN.md) */}
      <aside className="hidden w-[248px] shrink-0 lg:block">
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi Inventory"
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          <div
            className="fixed inset-0 bg-[#111c2e]/50"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-[260px] max-w-[80vw]">
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Main Operations Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#e4e7ec] bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Buka sidebar navigasi"
              className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-[#e4e7ec] text-[#182230] hover:bg-[#f5f7fa] lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="text-sm">
              <span className="text-[#667085]">Inventory</span>
              <span className="mx-2 text-[#98a2b3]">/</span>
              <span className="font-semibold text-[#182230]">{activeTitle}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void fetchInventory()}
              disabled={loading}
              className="inline-flex min-h-10 items-center gap-2 rounded-[10px] border border-[#e4e7ec] bg-white px-3 py-2 text-xs font-medium text-[#182230] hover:bg-[#f5f7fa] disabled:opacity-50"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Muat Ulang</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSection("stock-in");
                setTxFeedback(null);
              }}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-[10px] bg-[#3478c8] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#2864ad]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Catat Stok Masuk</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 p-4 sm:p-6 lg:p-8">
          {error && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#fecaca] bg-[#fef2f2] p-4 text-sm text-[#d04444]"
            >
              <span>{error}</span>
              <button
                type="button"
                onClick={() => void fetchInventory()}
                className="min-h-9 rounded-lg border border-[#fecaca] bg-white px-3 py-1 text-xs font-medium text-[#d04444]"
              >
                Coba Lagi
              </button>
            </div>
          )}

          {/* OVERVIEW SECTION */}
          {section === "overview" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-[#111c2e]">
                    Inventory Overview
                  </h1>
                  <p className="mt-1 text-sm text-[#667085]">
                    Ringkasan persediaan barang, peringatan stok, dan riwayat mutasi terbaru dari Supabase.
                  </p>
                </div>
                {items.length < 14 && !loading && (
                  <button
                    type="button"
                    disabled={seeding}
                    onClick={() => void handleSeed()}
                    className="inline-flex min-h-11 items-center rounded-[10px] bg-[#3478c8] px-4 py-2 text-sm font-medium text-white hover:bg-[#2864ad] disabled:opacity-50"
                  >
                    {seeding
                      ? "Mengisi Data Contoh..."
                      : "Muat 14 Barang Contoh ke Supabase"}
                  </button>
                )}
              </div>

              {/* 4 Real Metrics */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-[#e4e7ec] bg-white p-5">
                  <p className="text-xs font-medium text-[#667085]">
                    Total Produk
                  </p>
                  <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#111c2e]">
                    {loading ? "..." : metrics.totalProducts}
                  </p>
                  <p className="mt-1 text-xs text-[#667085]">SKU terdaftar</p>
                </div>

                <div className="rounded-xl border border-[#e4e7ec] bg-white p-5">
                  <p className="text-xs font-medium text-[#667085]">
                    Total Unit Stok
                  </p>
                  <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#111c2e]">
                    {loading ? "..." : metrics.totalStockUnits}
                  </p>
                  <p className="mt-1 text-xs text-[#667085]">
                    Akumulasi gudang aktif
                  </p>
                </div>

                <div className="rounded-xl border border-[#e4e7ec] bg-white p-5">
                  <p className="text-xs font-medium text-[#667085]">
                    Stok Menipis (&le;{metrics.lowStockThreshold})
                  </p>
                  <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#d58a19]">
                    {loading ? "..." : metrics.lowStockCount}
                  </p>
                  <p className="mt-1 text-xs text-[#667085]">
                    Perlu restock segera
                  </p>
                </div>

                <div className="rounded-xl border border-[#e4e7ec] bg-white p-5">
                  <p className="text-xs font-medium text-[#667085]">
                    Stok Habis (0)
                  </p>
                  <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#d04444]">
                    {loading ? "..." : metrics.outOfStockCount}
                  </p>
                  <p className="mt-1 text-xs text-[#667085]">
                    Tidak tersedia saat ini
                  </p>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-12">
                {/* Stock Alerts */}
                <section
                  aria-labelledby="stock-alerts-heading"
                  className="rounded-xl border border-[#e4e7ec] bg-white p-5 lg:col-span-5"
                >
                  <div className="flex items-center justify-between border-b border-[#e4e7ec] pb-3">
                    <div className="flex items-center gap-2">
                      <AlertTriangle
                        className="h-4 w-4 text-[#d58a19]"
                        aria-hidden="true"
                      />
                      <h2
                        id="stock-alerts-heading"
                        className="text-sm font-semibold text-[#111c2e]"
                      >
                        Peringatan Stok ({alertItems.length})
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setStockFilter("low");
                        setSection("products");
                      }}
                      className="text-xs font-medium text-[#3478c8] hover:underline"
                    >
                      Lihat Semua
                    </button>
                  </div>

                  {loading ? (
                    <p className="py-8 text-center text-sm text-[#667085]">
                      Memeriksa stok barang...
                    </p>
                  ) : alertItems.length === 0 ? (
                    <p className="py-8 text-center text-sm text-[#667085]">
                      {items.length === 0
                        ? "Belum ada data barang. Muat data contoh atau tambah barang baru."
                        : "Seluruh barang berada di atas batas minimum stok."}
                    </p>
                  ) : (
                    <ul className="divide-y divide-[#f1f5f9] pt-2">
                      {alertItems.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-center justify-between gap-3 py-3"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-[#182230]">
                              {item.name}
                            </p>
                            <p className="font-mono text-xs text-[#667085]">
                              {item.sku} · Sisa {item.quantity} {item.unit}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setTxItemId(item.id);
                              setSection("stock-in");
                              setTxFeedback(null);
                            }}
                            className="min-h-9 shrink-0 rounded-lg bg-[#eaf2fc] px-3 py-1.5 text-xs font-medium text-[#3478c8] hover:bg-[#d8e8fa]"
                          >
                            Restock
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                {/* Recent Stock Movements */}
                <section
                  aria-labelledby="recent-movements-heading"
                  className="rounded-xl border border-[#e4e7ec] bg-white p-5 lg:col-span-7"
                >
                  <div className="flex items-center justify-between border-b border-[#e4e7ec] pb-3">
                    <h2
                      id="recent-movements-heading"
                      className="text-sm font-semibold text-[#111c2e]"
                    >
                      Pergerakan Stok Terbaru
                    </h2>
                    <button
                      type="button"
                      onClick={() => setSection("history")}
                      className="text-xs font-medium text-[#3478c8] hover:underline"
                    >
                      Buka Ledger
                    </button>
                  </div>

                  {loading ? (
                    <p className="py-8 text-center text-sm text-[#667085]">
                      Memuat riwayat transaksi...
                    </p>
                  ) : movements.length === 0 ? (
                    <p className="py-8 text-center text-sm text-[#667085]">
                      Belum ada transaksi stok masuk atau keluar yang tercatat.
                    </p>
                  ) : (
                    <div className="overflow-x-auto pt-2">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="border-b border-[#e4e7ec] text-xs font-medium text-[#667085]">
                            <th className="py-2 pr-3">Barang</th>
                            <th className="py-2 pr-3">Tipe</th>
                            <th className="py-2 pr-3 text-right">Qty</th>
                            <th className="py-2">Waktu</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#f1f5f9]">
                          {movements.slice(0, 6).map((mov) => (
                            <tr key={mov.id}>
                              <td className="py-2.5 pr-3">
                                <p className="font-medium text-[#182230]">
                                  {mov.item?.name ?? "Barang"}
                                </p>
                                <p className="font-mono text-xs text-[#667085]">
                                  {mov.item?.sku ?? "-"}
                                </p>
                              </td>
                              <td className="py-2.5 pr-3">
                                <span
                                  className={`rounded-md px-2 py-0.5 font-mono text-xs font-medium ${
                                    mov.type === "IN"
                                      ? "bg-[#dcfce7] text-[#16865b]"
                                      : "bg-[#fee2e2] text-[#d04444]"
                                  }`}
                                >
                                  {mov.type}
                                </span>
                              </td>
                              <td className="py-2.5 pr-3 text-right font-mono font-semibold tabular-nums text-[#182230]">
                                {mov.type === "IN" ? "+" : "-"}
                                {mov.quantity}
                              </td>
                              <td className="py-2.5 text-xs text-[#667085]">
                                {formatDateTime(mov.created_at)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              </div>
            </div>
          )}

          {/* PRODUCTS SECTION */}
          {section === "products" && (
            <div className="grid gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleCreateProduct}
                noValidate
                className="space-y-4 rounded-xl border border-[#e4e7ec] bg-white p-5 lg:col-span-4"
              >
                <div>
                  <h1 className="text-base font-bold text-[#111c2e]">
                    Tambah Barang Baru
                  </h1>
                  <p className="text-xs text-[#667085]">
                    SKU harus unik pada tabel{" "}
                    <code className="font-mono text-[#182230]">inv_items</code>.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="inv-sku"
                    className="block text-xs font-medium text-[#182230]"
                  >
                    Kode SKU
                  </label>
                  <input
                    id="inv-sku"
                    type="text"
                    required
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    placeholder="INV-KB-010"
                    className="min-h-11 w-full rounded-[10px] border border-[#e4e7ec] bg-[#f5f7fa] px-3 py-2 font-mono text-sm uppercase text-[#182230]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="inv-name"
                    className="block text-xs font-medium text-[#182230]"
                  >
                    Nama Barang
                  </label>
                  <input
                    id="inv-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nama barang inventaris"
                    className="min-h-11 w-full rounded-[10px] border border-[#e4e7ec] bg-[#f5f7fa] px-3 py-2 text-sm text-[#182230]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="inv-cat"
                    className="block text-xs font-medium text-[#182230]"
                  >
                    Kategori
                  </label>
                  <input
                    id="inv-cat"
                    type="text"
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="Contoh: Perangkat Input, Jaringan"
                    className="min-h-11 w-full rounded-[10px] border border-[#e4e7ec] bg-[#f5f7fa] px-3 py-2 text-sm text-[#182230]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="inv-qty"
                      className="block text-xs font-medium text-[#182230]"
                    >
                      Stok Awal
                    </label>
                    <input
                      id="inv-qty"
                      type="number"
                      min={0}
                      value={initialQty}
                      onChange={(e) => setInitialQty(e.target.value)}
                      className="min-h-11 w-full rounded-[10px] border border-[#e4e7ec] bg-[#f5f7fa] px-3 py-2 font-mono text-sm text-[#182230]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="inv-unit"
                      className="block text-xs font-medium text-[#182230]"
                    >
                      Satuan
                    </label>
                    <input
                      id="inv-unit"
                      type="text"
                      value={unit}
                      onChange={(e) => setUnit(e.target.value)}
                      placeholder="unit / pcs / box"
                      className="min-h-11 w-full rounded-[10px] border border-[#e4e7ec] bg-[#f5f7fa] px-3 py-2 text-sm text-[#182230]"
                    />
                  </div>
                </div>

                {productFeedback && (
                  <p
                    role={productFeedback.type === "error" ? "alert" : "status"}
                    className={`rounded-lg px-3 py-2 text-xs ${
                      productFeedback.type === "error"
                        ? "bg-[#fef2f2] text-[#d04444]"
                        : "bg-[#dcfce7] text-[#16865b]"
                    }`}
                  >
                    {productFeedback.text}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={creating}
                  className="inline-flex min-h-11 w-full items-center justify-center rounded-[10px] bg-[#3478c8] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#2864ad] disabled:opacity-50"
                >
                  {creating ? "Menyimpan..." : "Simpan Barang"}
                </button>
              </form>

              <div className="space-y-4 rounded-xl border border-[#e4e7ec] bg-white p-5 lg:col-span-8">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="relative flex-1">
                    <label htmlFor="inv-search" className="sr-only">
                      Cari barang atau SKU
                    </label>
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#667085]"
                      aria-hidden="true"
                    />
                    <input
                      id="inv-search"
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Cari SKU, nama barang, atau kategori..."
                      className="min-h-11 w-full rounded-[10px] border border-[#e4e7ec] bg-[#f5f7fa] py-2 pl-9 pr-3 text-sm text-[#182230]"
                    />
                  </div>

                  <div className="flex gap-1.5">
                    {(
                      [
                        { id: "all", label: "Semua" },
                        { id: "low", label: "Menipis" },
                        { id: "out", label: "Habis" },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        aria-pressed={stockFilter === f.id}
                        onClick={() => setStockFilter(f.id)}
                        className={`min-h-11 rounded-[10px] px-3 text-xs font-medium ${
                          stockFilter === f.id
                            ? "bg-[#111c2e] text-white"
                            : "border border-[#e4e7ec] bg-white text-[#667085] hover:bg-[#f5f7fa]"
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredItems.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#e4e7ec] bg-[#f5f7fa] p-8 text-center space-y-3">
                    <p className="text-sm font-medium text-[#182230]">
                      {items.length === 0
                        ? "Belum ada data barang di inventaris."
                        : "Tidak ada barang yang cocok dengan filter."}
                    </p>
                    {items.length === 0 && (
                      <button
                        type="button"
                        disabled={seeding}
                        onClick={() => void handleSeed()}
                        className="inline-flex min-h-10 items-center rounded-[10px] bg-[#3478c8] px-4 py-2 text-xs font-medium text-white"
                      >
                        {seeding ? "Mengisi..." : "Muat 6 Barang Contoh"}
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-[#e4e7ec] text-xs font-medium text-[#667085]">
                          <th className="py-2.5 pr-4">SKU</th>
                          <th className="py-2.5 pr-4">Nama Barang</th>
                          <th className="py-2.5 pr-4">Kategori</th>
                          <th className="py-2.5 pr-4 text-right">Stok</th>
                          <th className="py-2.5 pr-4">Status</th>
                          <th className="py-2.5 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#f1f5f9]">
                        {filteredItems.map((item) => (
                          <tr key={item.id}>
                            <td className="py-3 pr-4 font-mono text-xs font-medium text-[#111c2e]">
                              {item.sku}
                            </td>
                            <td className="py-3 pr-4 font-medium text-[#182230]">
                              {item.name}
                            </td>
                            <td className="py-3 pr-4 text-xs text-[#667085]">
                              {item.category}
                            </td>
                            <td className="py-3 pr-4 text-right font-mono font-semibold tabular-nums text-[#182230]">
                              {item.quantity}{" "}
                              <span className="font-sans text-xs font-normal text-[#667085]">
                                {item.unit}
                              </span>
                            </td>
                            <td className="py-3 pr-4">
                              <StockStatusBadge
                                quantity={item.quantity}
                                threshold={metrics.lowStockThreshold}
                              />
                            </td>
                            <td className="py-3 text-right">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setTxItemId(item.id);
                                    setSection("stock-in");
                                    setTxFeedback(null);
                                  }}
                                  className="min-h-8 rounded-md bg-[#eaf2fc] px-2.5 py-1 text-xs font-medium text-[#3478c8] hover:bg-[#d8e8fa]"
                                >
                                  +IN
                                </button>
                                <button
                                  type="button"
                                  disabled={item.quantity === 0}
                                  onClick={() => {
                                    setTxItemId(item.id);
                                    setSection("stock-out");
                                    setTxFeedback(null);
                                  }}
                                  className="min-h-8 rounded-md bg-[#f5f7fa] px-2.5 py-1 text-xs font-medium text-[#182230] hover:bg-[#e4e7ec] disabled:opacity-40"
                                >
                                  -OUT
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteTarget(item)}
                                  aria-label={`Hapus ${item.name}`}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#d04444] hover:bg-[#fee2e2]"
                                >
                                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STOCK IN / STOCK OUT FORM */}
          {(section === "stock-in" || section === "stock-out") && (
            <div className="mx-auto max-w-xl rounded-xl border border-[#e4e7ec] bg-white p-6">
              <div className="space-y-1 border-b border-[#e4e7ec] pb-4">
                <h1 className="text-xl font-bold text-[#111c2e]">
                  {section === "stock-in"
                    ? "Catat Barang Masuk (Stock In)"
                    : "Catat Barang Keluar (Stock Out)"}
                </h1>
                <p className="text-sm text-[#667085]">
                  {section === "stock-in"
                    ? "Menambah jumlah stok barang dan menyimpan jejak audit di inv_movements."
                    : "Mengurangi stok barang secara tervalidasi. Sistem mencegah stok menjadi negatif."}
                </p>
              </div>

              {items.length === 0 ? (
                <div className="py-8 text-center space-y-3">
                  <p className="text-sm text-[#667085]">
                    Tambahkan barang terlebih dahulu sebelum mencatat transaksi stok.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSection("products")}
                    className="inline-flex min-h-10 items-center rounded-[10px] bg-[#3478c8] px-4 py-2 text-xs font-medium text-white"
                  >
                    Buka Data Barang
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={(e) =>
                    void handleRecordMovement(
                      e,
                      section === "stock-in" ? "IN" : "OUT"
                    )
                  }
                  noValidate
                  className="mt-5 space-y-4"
                >
                  <div className="space-y-1.5">
                    <label
                      htmlFor="tx-item"
                      className="block text-xs font-medium text-[#182230]"
                    >
                      Pilih Barang
                    </label>
                    <select
                      id="tx-item"
                      value={txItemId}
                      onChange={(e) => setTxItemId(e.target.value)}
                      className="min-h-11 w-full rounded-[10px] border border-[#e4e7ec] bg-[#f5f7fa] px-3 py-2 text-sm text-[#182230]"
                    >
                      {items.map((item) => (
                        <option key={item.id} value={item.id}>
                          [{item.sku}] {item.name} (Stok: {item.quantity}{" "}
                          {item.unit})
                        </option>
                      ))}
                    </select>
                  </div>

                  {selectedTxItem && (
                    <div className="flex items-center justify-between rounded-lg bg-[#f5f7fa] px-3.5 py-2.5 text-xs">
                      <span className="text-[#667085]">Stok Saat Ini</span>
                      <span className="font-mono font-semibold text-[#111c2e]">
                        {selectedTxItem.quantity} {selectedTxItem.unit}
                      </span>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label
                      htmlFor="tx-qty"
                      className="block text-xs font-medium text-[#182230]"
                    >
                      Jumlah ({selectedTxItem?.unit ?? "unit"})
                    </label>
                    <input
                      id="tx-qty"
                      type="number"
                      min={1}
                      max={
                        section === "stock-out" && selectedTxItem
                          ? selectedTxItem.quantity
                          : undefined
                      }
                      required
                      value={txQty}
                      onChange={(e) => setTxQty(e.target.value)}
                      className="min-h-11 w-full rounded-[10px] border border-[#e4e7ec] bg-[#f5f7fa] px-3 py-2 font-mono text-sm text-[#182230]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="tx-note"
                      className="block text-xs font-medium text-[#182230]"
                    >
                      Catatan / Referensi Supplier atau Tujuan
                    </label>
                    <textarea
                      id="tx-note"
                      rows={3}
                      value={txNote}
                      onChange={(e) => setTxNote(e.target.value)}
                      placeholder={
                        section === "stock-in"
                          ? "Contoh: Pengiriman PO-2026-014 dari Supplier"
                          : "Contoh: Pengeluaran untuk Divisi Operasional"
                      }
                      className="w-full rounded-[10px] border border-[#e4e7ec] bg-[#f5f7fa] px-3 py-2 text-sm text-[#182230]"
                    />
                  </div>

                  {txFeedback && (
                    <p
                      role={txFeedback.type === "error" ? "alert" : "status"}
                      className={`rounded-lg px-3.5 py-2.5 text-xs ${
                        txFeedback.type === "error"
                          ? "bg-[#fef2f2] text-[#d04444]"
                          : "bg-[#dcfce7] text-[#16865b]"
                      }`}
                    >
                      {txFeedback.text}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={txSubmitting}
                    className={`inline-flex min-h-12 w-full items-center justify-center rounded-[10px] px-4 py-2.5 text-sm font-medium text-white transition-colors disabled:opacity-50 ${
                      section === "stock-in"
                        ? "bg-[#3478c8] hover:bg-[#2864ad]"
                        : "bg-[#111c2e] hover:bg-[#1e2d45]"
                    }`}
                  >
                    {txSubmitting
                      ? "Memproses Transaksi..."
                      : section === "stock-in"
                        ? "Konfirmasi Stock In"
                        : "Konfirmasi Stock Out"}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* STOCK HISTORY LEDGER */}
          {section === "history" && (
            <div className="space-y-4 rounded-xl border border-[#e4e7ec] bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e4e7ec] pb-4">
                <div>
                  <h1 className="text-lg font-bold text-[#111c2e]">
                    Stock Movement Ledger
                  </h1>
                  <p className="text-xs text-[#667085]">
                    Jejak audit 50 pergerakan stok terakhir dari tabel{" "}
                    <code className="font-mono text-[#182230]">
                      inv_movements
                    </code>
                    .
                  </p>
                </div>

                <div className="flex gap-1.5">
                  {(
                    [
                      { id: "all", label: "Semua" },
                      { id: "IN", label: "Stock In" },
                      { id: "OUT", label: "Stock Out" },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      aria-pressed={historyTypeFilter === f.id}
                      onClick={() => setHistoryTypeFilter(f.id)}
                      className={`min-h-10 rounded-[10px] px-3 text-xs font-medium ${
                        historyTypeFilter === f.id
                          ? "bg-[#111c2e] text-white"
                          : "border border-[#e4e7ec] bg-white text-[#667085] hover:bg-[#f5f7fa]"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredMovements.length === 0 ? (
                <p className="py-10 text-center text-sm text-[#667085]">
                  Belum ada riwayat transaksi untuk filter ini.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#e4e7ec] text-xs font-medium text-[#667085]">
                        <th className="py-2.5 pr-4">Waktu</th>
                        <th className="py-2.5 pr-4">SKU</th>
                        <th className="py-2.5 pr-4">Barang</th>
                        <th className="py-2.5 pr-4">Tipe</th>
                        <th className="py-2.5 pr-4 text-right">Qty</th>
                        <th className="py-2.5">Catatan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f1f5f9]">
                      {filteredMovements.map((mov) => (
                        <tr key={mov.id}>
                          <td className="py-3 pr-4 text-xs text-[#667085]">
                            {formatDateTime(mov.created_at)}
                          </td>
                          <td className="py-3 pr-4 font-mono text-xs text-[#111c2e]">
                            {mov.item?.sku ?? "-"}
                          </td>
                          <td className="py-3 pr-4 font-medium text-[#182230]">
                            {mov.item?.name ?? "Barang terhapus"}
                          </td>
                          <td className="py-3 pr-4">
                            <span
                              className={`rounded-md px-2 py-0.5 font-mono text-xs font-medium ${
                                mov.type === "IN"
                                  ? "bg-[#dcfce7] text-[#16865b]"
                                  : "bg-[#fee2e2] text-[#d04444]"
                              }`}
                            >
                              {mov.type}
                            </span>
                          </td>
                          <td className="py-3 pr-4 text-right font-mono font-semibold tabular-nums text-[#182230]">
                            {mov.type === "IN" ? "+" : "-"}
                            {mov.quantity} {mov.item?.unit ?? ""}
                          </td>
                          <td className="py-3 text-xs text-[#667085]">
                            {mov.note ?? "-"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Confirm Destructive Dialog */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-delete-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111c2e]/50 p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#e4e7ec] bg-white p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <h2
                id="confirm-delete-title"
                className="text-base font-bold text-[#111c2e]"
              >
                Hapus Barang dari Inventaris?
              </h2>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                aria-label="Tutup dialog"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#667085] hover:bg-[#f5f7fa]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="text-sm text-[#667085]">
              Barang <strong className="text-[#182230]">{deleteTarget.name}</strong> (
              <code className="font-mono text-xs">{deleteTarget.sku}</code>) beserta seluruh riwayat mutasinya akan dihapus permanen.
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="min-h-10 rounded-[10px] border border-[#e4e7ec] bg-white px-4 py-2 text-xs font-medium text-[#182230] hover:bg-[#f5f7fa]"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void confirmDelete()}
                className="min-h-10 rounded-[10px] bg-[#d04444] px-4 py-2 text-xs font-medium text-white hover:bg-[#b53737] disabled:opacity-50"
              >
                {deleting ? "Menghapus..." : "Hapus Permanen"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
