"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import type { ShopOrder } from "../types";
import { formatRupiah } from "./ProductDetailModal";

const ORDER_STATUSES = [
  { value: "PENDING", label: "Menunggu Pembayaran" },
  { value: "PAID", label: "Dibayar" },
  { value: "SHIPPED", label: "Dikirim" },
  { value: "COMPLETED", label: "Selesai" },
  { value: "CANCELLED", label: "Dibatalkan" },
];

const STATUS_STYLE: Record<string, string> = {
  PENDING: "bg-[#fef3c7] text-[#b45309]",
  PAID: "bg-[#e0f2fe] text-[#0369a1]",
  SHIPPED: "bg-[#eaf2fc] text-[#3478c8]",
  COMPLETED: "bg-[#dcfce7] text-[#15803d]",
  CANCELLED: "bg-[#fee2e2] text-[#b91c1c]",
};

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function OrdersPanel() {
  const [orders, setOrders] = useState<ShopOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/toko-online/orders", {
        cache: "no-store",
      });
      const data = (await response.json()) as {
        orders?: ShopOrder[];
        error?: string;
      };

      if (!response.ok) {
        setError(data.error ?? "Gagal memuat daftar pesanan.");
        return;
      }

      setOrders(data.orders ?? []);
    } catch {
      setError("Tidak dapat menghubungi endpoint /api/toko-online/orders.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchOrders();
  }, [fetchOrders]);

  async function handleStatusChange(orderId: string, newStatus: string) {
    setUpdatingId(orderId);
    try {
      const response = await fetch("/api/toko-online/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: orderId, status: newStatus }),
      });

      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        setError(data.error ?? "Gagal mengubah status pesanan.");
        return;
      }

      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, status: newStatus } : order
        )
      );
    } catch {
      setError("Koneksi gagal saat memperbarui status.");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <section aria-labelledby="orders-heading" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="orders-heading" className="text-xl font-bold text-[#18181b]">
            Riwayat &amp; Manajemen Pesanan
          </h2>
          <p className="text-sm text-[#52525b]">
            Data transaksi dari tabel{" "}
            <code className="font-mono text-xs text-[#18181b]">shop_orders</code>{" "}
            dan{" "}
            <code className="font-mono text-xs text-[#18181b]">
              shop_order_items
            </code>
            .
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchOrders()}
          disabled={loading}
          className="inline-flex min-h-11 items-center gap-2 rounded-[10px] border border-[#e4e4e7] bg-white px-4 py-2 text-xs font-medium text-[#18181b] hover:bg-[#eaf2fc] hover:text-[#3478c8] disabled:opacity-50"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{loading ? "Memuat..." : "Muat Ulang"}</span>
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-[#fecaca] bg-[#fef2f2] p-4 text-sm text-[#b91c1c]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-[#e4e4e7] bg-white p-10 text-center text-sm text-[#52525b]">
          Memuat riwayat pesanan dari Supabase...
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#e4e4e7] bg-white p-10 text-center">
          <p className="text-sm font-medium text-[#18181b]">
            Belum ada pesanan tercatat.
          </p>
          <p className="mt-1 text-xs text-[#52525b]">
            Tambahkan produk ke keranjang pada tab Katalog atau gunakan Quick Top Up untuk melihat pesanan muncul di sini.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article
              key={order.id}
              className="rounded-2xl border border-[#e4e4e7] bg-white p-5 sm:p-6"
            >
              <div className="flex flex-col justify-between gap-4 border-b border-[#f1f5f4] pb-4 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-base font-semibold text-[#18181b]">
                      {order.customer_name}
                    </h3>
                    <span
                      className={`rounded-lg px-2.5 py-0.5 text-xs font-medium ${
                        STATUS_STYLE[order.status] ??
                        "bg-[#f1f5f4] text-[#52525b]"
                      }`}
                    >
                      {ORDER_STATUSES.find((s) => s.value === order.status)
                        ?.label ?? order.status}
                    </span>
                  </div>
                  <p className="font-mono text-xs text-[#71717a]">
                    ID: {order.id.slice(0, 8)} · {formatDate(order.created_at)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="text-left sm:text-right">
                    <p className="text-xs text-[#71717a]">Total</p>
                    <p className="text-base font-bold text-[#18181b]">
                      {formatRupiah(order.total_amount)}
                    </p>
                  </div>

                  <label className="sr-only" htmlFor={`status-${order.id}`}>
                    Ubah status pesanan {order.customer_name}
                  </label>
                  <select
                    id={`status-${order.id}`}
                    value={order.status}
                    disabled={updatingId === order.id}
                    onChange={(e) =>
                      void handleStatusChange(order.id, e.target.value)
                    }
                    className="min-h-11 rounded-[10px] border border-[#e4e4e7] bg-[#f8faf9] px-3 py-2 text-xs font-medium text-[#18181b]"
                  >
                    {ORDER_STATUSES.map((st) => (
                      <option key={st.value} value={st.value}>
                        {st.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {order.items && order.items.length > 0 && (
                <ul className="mt-4 divide-y divide-[#f1f5f4] text-sm">
                  {order.items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-4 py-2"
                    >
                      <span className="text-[#52525b]">
                        {item.product?.name ?? "Produk"} × {item.quantity}
                      </span>
                      <span className="font-mono text-xs font-medium text-[#18181b]">
                        {formatRupiah(item.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
