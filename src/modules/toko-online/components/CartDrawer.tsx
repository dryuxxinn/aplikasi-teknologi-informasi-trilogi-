"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Minus, Plus, Trash2, X } from "lucide-react";
import { inferProductCategory, type CartEntry } from "../types";
import { formatRupiah } from "./ProductDetailModal";

interface CartDrawerProps {
  open: boolean;
  items: CartEntry[];
  onClose: () => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemove: (productId: string) => void;
  onCheckoutSuccess: () => void;
}

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onCheckoutSuccess,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState("");
  const [gameAccount, setGameAccount] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const hasTopUpItem = items.some(
    (entry) => inferProductCategory(entry.product) === "top-up"
  );

  const subtotal = items.reduce(
    (sum, entry) => sum + entry.product.price * entry.quantity,
    0
  );

  async function handleCheckout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!customerName.trim()) {
      setError("Masukkan nama pemesan terlebih dahulu.");
      return;
    }

    if (hasTopUpItem && !gameAccount.trim()) {
      setError(
        "Masukkan Game ID / Riot ID / Zone ID untuk pesanan Top Up Game."
      );
      return;
    }

    if (items.length === 0) {
      setError("Keranjang belanja masih kosong.");
      return;
    }

    const formattedCustomer =
      hasTopUpItem && gameAccount.trim()
        ? `${customerName.trim()} (Game ID: ${gameAccount.trim()})`
        : customerName.trim();

    setSubmitting(true);
    try {
      const response = await fetch("/api/toko-online/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: formattedCustomer,
          items: items.map((entry) => ({
            productId: entry.product.id,
            quantity: entry.quantity,
          })),
        }),
      });

      const data = (await response.json()) as {
        order?: { id: string };
        error?: string;
      };

      if (!response.ok) {
        setError(data.error ?? "Gagal memproses pesanan.");
        return;
      }

      setCustomerName("");
      setGameAccount("");
      setSuccessMsg(
        "Pesanan SIN STORE berhasil disimpan ke Supabase dan stok telah diperbarui."
      );
      onCheckoutSuccess();
    } catch {
      setError("Gagal menghubungi server checkout.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-[#18181b]/50"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-[#e4e4e7] bg-[#f8faf9]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#e4e4e7] bg-white px-6 py-4">
          <h2
            id="cart-drawer-title"
            className="text-base font-semibold text-[#18181b]"
          >
            Keranjang SIN STORE ({items.reduce((s, i) => s + i.quantity, 0)})
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup keranjang belanja"
            className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] text-[#52525b] hover:bg-[#eaf2fc] hover:text-[#3478c8]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {successMsg && (
            <p
              role="status"
              className="mb-4 rounded-[10px] border border-[#bbf7d0] bg-[#dcfce7] px-3.5 py-2.5 text-sm text-[#15803d]"
            >
              {successMsg}
            </p>
          )}

          {items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#e4e4e7] bg-white p-8 text-center">
              <p className="text-sm font-medium text-[#18181b]">
                Keranjang masih kosong.
              </p>
              <p className="mt-1 text-xs text-[#52525b]">
                Tambahkan alat gaming atau paket top up game dari katalog untuk mencoba checkout ke Supabase.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map(({ product, quantity }) => (
                <li
                  key={product.id}
                  className="flex gap-3.5 rounded-2xl border border-[#e4e4e7] bg-white p-3.5"
                >
                  <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-[#e4e4e7] bg-[#f1f5f4]">
                    {product.image_url ? (
                      <img
                        src={product.image_url}
                        alt={product.name}
                        width={160}
                        height={120}
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-[#18181b]">
                        {product.name}
                      </p>
                      <button
                        type="button"
                        onClick={() => onRemove(product.id)}
                        aria-label={`Hapus ${product.name} dari keranjang`}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#b91c1c] hover:bg-[#fee2e2]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <p className="text-xs font-medium text-[#52525b]">
                      {formatRupiah(product.price)}
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(product.id, -1)}
                        aria-label={`Kurangi jumlah ${product.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e4e4e7] bg-[#f1f5f4] text-[#18181b] hover:bg-[#eaf2fc] hover:text-[#3478c8]"
                      >
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <span className="min-w-6 text-center font-mono text-xs font-semibold text-[#18181b]">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        disabled={quantity >= product.stock}
                        onClick={() => onUpdateQty(product.id, 1)}
                        aria-label={`Tambah jumlah ${product.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e4e4e7] bg-[#f1f5f4] text-[#18181b] hover:bg-[#eaf2fc] hover:text-[#3478c8] disabled:opacity-40"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <form
            onSubmit={handleCheckout}
            noValidate
            className="space-y-4 border-t border-[#e4e4e7] bg-white p-6"
          >
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#52525b]">Total Pembayaran</span>
              <span className="text-lg font-bold text-[#18181b]">
                {formatRupiah(subtotal)}
              </span>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="checkout-customer-name"
                className="block text-xs font-medium text-[#52525b]"
              >
                Nama Pemesan
              </label>
              <input
                id="checkout-customer-name"
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Nama lengkap pemesan"
                className="min-h-11 w-full rounded-[10px] border border-[#e4e4e7] bg-[#f8faf9] px-3.5 py-2 text-sm text-[#18181b] placeholder:text-[#71717a]"
              />
            </div>

            {hasTopUpItem && (
              <div className="space-y-1.5">
                <label
                  htmlFor="checkout-game-id"
                  className="block text-xs font-medium text-[#52525b]"
                >
                  Game ID / Riot ID / Zone ID (Wajib untuk Top Up)
                </label>
                <input
                  id="checkout-game-id"
                  type="text"
                  required
                  value={gameAccount}
                  onChange={(e) => setGameAccount(e.target.value)}
                  placeholder="Contoh: Player#ID1 atau 12345678 (2024)"
                  className="min-h-11 w-full rounded-[10px] border border-[#bae6fd] bg-[#f8faf9] px-3.5 py-2 font-mono text-xs text-[#18181b] placeholder:text-[#71717a]"
                />
              </div>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-[10px] border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-xs text-[#b91c1c]"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-12 w-full items-center justify-center rounded-[10px] bg-[#3478c8] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#2864ad] disabled:opacity-50"
            >
              {submitting ? "Memproses Checkout..." : "Buat Pesanan Sekarang"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
