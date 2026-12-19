"use client";

import { useEffect } from "react";
import { ShoppingBag, X } from "lucide-react";
import type { ShopProduct } from "../types";

interface ProductDetailModalProps {
  product: ShopProduct | null;
  onClose: () => void;
  onAddToCart: (product: ShopProduct) => void;
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  useEffect(() => {
    if (!product) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18181b]/55 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#e4e4e7] bg-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#e4e4e7] px-6 py-4">
          <span className="font-mono text-xs text-[#71717a]">
            Detail Produk
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail produk"
            className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] text-[#52525b] transition-colors hover:bg-[#eaf2fc] hover:text-[#3478c8]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid gap-6 p-6 sm:grid-cols-12">
          <div className="overflow-hidden rounded-xl border border-[#e4e4e7] bg-[#f8faf9] sm:col-span-6">
            {product.image_url ? (
              <img
                src={product.image_url}
                alt={product.name}
                width={640}
                height={480}
                className="aspect-[4/3] h-full w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[4/3] items-center justify-center text-xs text-[#71717a]">
                Tanpa foto produk
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between space-y-5 sm:col-span-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-lg px-2.5 py-0.5 text-xs font-medium ${
                    product.stock > 0
                      ? "bg-[#dcfce7] text-[#15803d]"
                      : "bg-[#fee2e2] text-[#b91c1c]"
                  }`}
                >
                  {product.stock > 0
                    ? `Stok tersedia: ${product.stock}`
                    : "Stok habis"}
                </span>
              </div>

              <h2
                id="product-modal-title"
                className="text-xl font-bold text-[#18181b]"
              >
                {product.name}
              </h2>

              <p className="text-2xl font-bold text-[#18181b]">
                {formatRupiah(product.price)}
              </p>

              <p className="text-sm leading-relaxed text-[#52525b]">
                {product.description ?? "Belum ada deskripsi untuk produk ini."}
              </p>
            </div>

            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => {
                onAddToCart(product);
                onClose();
              }}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[10px] bg-[#3478c8] px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-[#2864ad] disabled:opacity-50"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>
                {product.stock > 0 ? "Tambah ke Keranjang" : "Stok Habis"}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
