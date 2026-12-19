"use client";

import { useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  CATEGORY_LABEL,
  inferProductCategory,
  type ProductCategory,
  type ShopProduct,
} from "../types";
import { formatRupiah } from "./ProductDetailModal";

const IMAGE_PRESETS = [
  { label: "Keyboard Gaming", value: "/images/shop/gaming-keyboard.jpg" },
  { label: "Mouse Gaming", value: "/images/shop/gaming-mouse.svg" },
  { label: "Headset Gaming", value: "/images/shop/gaming-headset.jpg" },
  { label: "Voucher Top Up Game", value: "/images/shop/game-topup.jpg" },
];

interface AdminProductsPanelProps {
  products: ShopProduct[];
  onRefresh: () => Promise<void>;
  onSeed: () => Promise<void>;
  seeding: boolean;
}

export function AdminProductsPanel({
  products,
  onRefresh,
  onSeed,
  seeding,
}: AdminProductsPanelProps) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<ProductCategory>("gaming-gear");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("15");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState(IMAGE_PRESETS[0].value);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (!name.trim() || !price.trim()) {
      setError("Nama dan harga produk wajib diisi.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/toko-online", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          category,
          price: Number(price),
          stock: Number(stock),
          description: description.trim(),
          image_url: imageUrl.trim(),
        }),
      });

      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Gagal menambah produk.");
        return;
      }

      setName("");
      setPrice("");
      setStock("15");
      setDescription("");
      setSuccess("Produk baru SIN STORE berhasil ditambahkan ke Supabase.");
      await onRefresh();
    } catch {
      setError("Gagal menghubungi server.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRestock(product: ShopProduct, delta: number) {
    setBusyId(product.id);
    setError(null);
    try {
      const nextStock = Math.max(0, product.stock + delta);
      const response = await fetch("/api/toko-online", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: product.id, stock: nextStock }),
      });

      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        setError(data.error ?? "Gagal mengubah stok.");
        return;
      }
      await onRefresh();
    } catch {
      setError("Koneksi gagal saat memperbarui stok.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(productId: string) {
    setBusyId(productId);
    setError(null);
    try {
      const response = await fetch(
        `/api/toko-online?id=${encodeURIComponent(productId)}`,
        { method: "DELETE" }
      );
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Gagal menghapus produk.");
        return;
      }
      await onRefresh();
    } catch {
      setError("Koneksi gagal saat menghapus produk.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section
      aria-labelledby="admin-products-heading"
      className="grid gap-8 lg:grid-cols-12"
    >
      <form
        onSubmit={handleCreate}
        noValidate
        className="space-y-4 rounded-2xl border border-[#e4e4e7] bg-white p-6 lg:col-span-5"
      >
        <div className="space-y-1">
          <h2
            id="admin-products-heading"
            className="text-lg font-bold text-[#18181b]"
          >
            Tambah Produk SIN STORE
          </h2>
          <p className="text-xs text-[#52525b]">
            Data disimpan ke tabel{" "}
            <code className="font-mono text-[#18181b]">shop_products</code>.
          </p>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="prod-category"
            className="block text-xs font-medium text-[#52525b]"
          >
            Kategori
          </label>
          <select
            id="prod-category"
            value={category}
            onChange={(e) => {
              const nextCat = e.target.value as ProductCategory;
              setCategory(nextCat);
              if (nextCat === "top-up") {
                setImageUrl("/images/shop/game-topup.jpg");
              } else {
                setImageUrl("/images/shop/gaming-keyboard.jpg");
              }
            }}
            className="min-h-11 w-full rounded-[10px] border border-[#e4e4e7] bg-[#f8faf9] px-3.5 py-2 text-sm text-[#18181b]"
          >
            <option value="gaming-gear">Alat Gaming (Gear)</option>
            <option value="top-up">Top Up Game</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="prod-name"
            className="block text-xs font-medium text-[#52525b]"
          >
            Nama Produk / Paket Top Up
          </label>
          <input
            id="prod-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: SIN Pro Mousepad XL atau Top Up 2.000 VP"
            className="min-h-11 w-full rounded-[10px] border border-[#e4e4e7] bg-[#f8faf9] px-3.5 py-2 text-sm text-[#18181b]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label
              htmlFor="prod-price"
              className="block text-xs font-medium text-[#52525b]"
            >
              Harga (Rp)
            </label>
            <input
              id="prod-price"
              type="number"
              min={1000}
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="250000"
              className="min-h-11 w-full rounded-[10px] border border-[#e4e4e7] bg-[#f8faf9] px-3.5 py-2 text-sm text-[#18181b]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="prod-stock"
              className="block text-xs font-medium text-[#52525b]"
            >
              Stok Awal
            </label>
            <input
              id="prod-stock"
              type="number"
              min={0}
              required
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className="min-h-11 w-full rounded-[10px] border border-[#e4e4e7] bg-[#f8faf9] px-3.5 py-2 text-sm text-[#18181b]"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="prod-image"
            className="block text-xs font-medium text-[#52525b]"
          >
            Foto Produk
          </label>
          <select
            id="prod-image"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            className="min-h-11 w-full rounded-[10px] border border-[#e4e4e7] bg-[#f8faf9] px-3.5 py-2 text-sm text-[#18181b]"
          >
            {IMAGE_PRESETS.map((preset) => (
              <option key={preset.value} value={preset.value}>
                {preset.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="prod-desc"
            className="block text-xs font-medium text-[#52525b]"
          >
            Deskripsi Produk
          </label>
          <textarea
            id="prod-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Spesifikasi singkat alat gaming atau instruksi top up..."
            className="w-full rounded-[10px] border border-[#e4e4e7] bg-[#f8faf9] px-3.5 py-2 text-sm text-[#18181b]"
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

        {success && (
          <p
            role="status"
            className="rounded-[10px] border border-[#bbf7d0] bg-[#dcfce7] px-3 py-2 text-xs text-[#15803d]"
          >
            {success}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[10px] bg-[#3478c8] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#2864ad] disabled:opacity-50"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{submitting ? "Menyimpan..." : "Simpan ke Katalog"}</span>
        </button>
      </form>

      <div className="space-y-4 rounded-2xl border border-[#e4e4e7] bg-white p-6 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e4e4e7] pb-4">
          <div>
            <h3 className="text-base font-semibold text-[#18181b]">
              Katalog Database ({products.length})
            </h3>
            <p className="text-xs text-[#71717a]">
              Kelola stok, muat katalog SIN STORE, atau hapus produk.
            </p>
          </div>
          <button
            type="button"
            disabled={seeding}
            onClick={() => void onSeed()}
            className="inline-flex min-h-10 items-center rounded-[10px] border border-[#e4e4e7] bg-[#f1f5f4] px-3.5 py-1.5 text-xs font-medium text-[#18181b] hover:bg-[#eaf2fc] hover:text-[#3478c8] disabled:opacity-50"
          >
            {seeding ? "Memuat..." : "Muat 12 Produk SIN STORE"}
          </button>
        </div>

        {products.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#e4e4e7] bg-[#f8faf9] p-8 text-center">
            <p className="text-sm font-medium text-[#18181b]">
              Belum ada produk di tabel shop_products.
            </p>
            <p className="mt-1 text-xs text-[#52525b]">
              Klik &ldquo;Muat 6 Produk SIN STORE&rdquo; untuk mengisi alat gaming &amp; paket top up contoh.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#e4e4e7] text-xs font-medium text-[#71717a]">
                  <th className="py-2.5 pr-4">Produk</th>
                  <th className="py-2.5 pr-4">Kategori</th>
                  <th className="py-2.5 pr-4">Harga</th>
                  <th className="py-2.5 pr-4">Stok</th>
                  <th className="py-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1f5f4]">
                {products.map((product) => {
                  const cat = inferProductCategory(product);
                  return (
                    <tr key={product.id}>
                      <td className="py-3 pr-4 font-medium text-[#18181b]">
                        {product.name}
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                            cat === "top-up"
                              ? "bg-[#e0f2fe] text-[#0369a1]"
                              : "bg-[#eaf2fc] text-[#3478c8]"
                          }`}
                        >
                          {CATEGORY_LABEL[cat]}
                        </span>
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs text-[#52525b]">
                        {formatRupiah(product.price)}
                      </td>
                      <td className="py-3 pr-4">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={
                              busyId === product.id || product.stock <= 0
                            }
                            onClick={() => void handleRestock(product, -1)}
                            aria-label={`Kurangi stok ${product.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e4e4e7] bg-[#f1f5f4] text-xs font-semibold text-[#18181b] hover:bg-[#eaf2fc] hover:text-[#3478c8] disabled:opacity-40"
                          >
                            -
                          </button>
                          <span className="min-w-7 text-center font-mono text-xs font-semibold text-[#18181b]">
                            {product.stock}
                          </span>
                          <button
                            type="button"
                            disabled={busyId === product.id}
                            onClick={() => void handleRestock(product, 5)}
                            aria-label={`Tambah 5 stok ${product.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e4e4e7] bg-[#f1f5f4] text-xs font-semibold text-[#18181b] hover:bg-[#eaf2fc] hover:text-[#3478c8] disabled:opacity-40"
                          >
                            +5
                          </button>
                        </div>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          disabled={busyId === product.id}
                          onClick={() => void handleDelete(product.id)}
                          aria-label={`Hapus produk ${product.name}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#b91c1c] hover:bg-[#fee2e2] disabled:opacity-40"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
