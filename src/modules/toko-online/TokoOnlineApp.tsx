"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CheckCircle2, Search, ShoppingBag } from "lucide-react";
import { BackToPortal } from "@/components/shared/BackToPortal";
import { SmoothScrollProvider } from "@/components/shared/SmoothScrollProvider";
import { SinStoreLogo } from "@/components/shared/BrandLogos";
import {
  CATEGORY_LABEL,
  inferProductCategory,
  type CartEntry,
  type ProductCategory,
  type ShopProduct,
  type StoreSummary,
} from "./types";
import { formatRupiah, ProductDetailModal } from "./components/ProductDetailModal";
import { StoreSummaryBar } from "./components/StoreSummaryBar";
import { QuickTopUpWidget } from "./components/QuickTopUpWidget";
import { CartDrawer } from "./components/CartDrawer";
import { OrdersPanel } from "./components/OrdersPanel";
import { AdminProductsPanel } from "./components/AdminProductsPanel";

type ActiveTab = "catalog" | "orders" | "admin";
type CategoryFilter = "all" | ProductCategory;
type SortOrder = "newest" | "price-asc" | "price-desc";

const EMPTY_SUMMARY: StoreSummary = {
  totalProducts: 0,
  gamingGearCount: 0,
  topUpCount: 0,
  totalStock: 0,
  totalOrders: 0,
  pendingOrders: 0,
  totalRevenue: 0,
};

function extractSpecTags(product: ShopProduct): string[] {
  const text = `${product.name} ${product.description ?? ""}`.toLowerCase();
  const tags: string[] = [];

  if (text.includes("65%")) tags.push("65% Layout");
  if (text.includes("hot-swap")) tags.push("Hot-Swap");
  if (text.includes("1000hz")) tags.push("1000Hz");
  if (text.includes("54 gram")) tags.push("54g Ultralight");
  if (text.includes("26.000 dpi")) tags.push("26K DPI");
  if (text.includes("2.4ghz")) tags.push("2.4GHz Wireless");
  if (text.includes("50mm")) tags.push("50mm Driver");
  if (text.includes("memory foam")) tags.push("Memory Foam");
  if (text.includes("region indonesia") || text.includes("region id"))
    tags.push("Region ID");
  if (text.includes("instan") || text.includes("1–5 menit"))
    tags.push("Proses Cepat");

  return tags.slice(0, 3);
}

export function TokoOnlineApp() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("catalog");
  const [products, setProducts] = useState<ShopProduct[]>([]);
  const [summary, setSummary] = useState<StoreSummary>(EMPTY_SUMMARY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [query, setQuery] = useState("");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");
  const [selectedProduct, setSelectedProduct] = useState<ShopProduct | null>(
    null
  );

  const [cart, setCart] = useState<CartEntry[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/toko-online", { cache: "no-store" });
      const data = (await response.json()) as {
        products?: ShopProduct[];
        summary?: StoreSummary;
        error?: string;
      };
      if (!response.ok) {
        setError(data.error ?? "Gagal memuat katalog produk SIN STORE.");
        return;
      }
      setProducts(data.products ?? []);
      setSummary(data.summary ?? EMPTY_SUMMARY);
    } catch {
      setError("Tidak dapat menghubungi endpoint /api/toko-online.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  async function handleSeedStarter() {
    setSeeding(true);
    setError(null);
    try {
      const response = await fetch("/api/toko-online", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "seed" }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Gagal memuat katalog SIN STORE.");
        return;
      }
      await fetchProducts();
    } catch {
      setError("Gagal menghubungi server saat memuat katalog SIN STORE.");
    } finally {
      setSeeding(false);
    }
  }

  function handleAddToCart(product: ShopProduct) {
    if (product.stock <= 0) return;
    setCart((prev) => {
      const existing = prev.find((entry) => entry.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) return prev;
        return prev.map((entry) =>
          entry.product.id === product.id
            ? { ...entry, quantity: entry.quantity + 1 }
            : entry
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    setToastMessage(`"${product.name}" ditambahkan ke keranjang.`);
  }

  function handleUpdateCartQty(productId: string, delta: number) {
    setCart((prev) =>
      prev
        .map((entry) => {
          if (entry.product.id !== productId) return entry;
          const next = entry.quantity + delta;
          if (next <= 0) return null;
          return {
            ...entry,
            quantity: Math.min(entry.product.stock, next),
          };
        })
        .filter((entry): entry is CartEntry => entry !== null)
    );
  }

  function handleRemoveFromCart(productId: string) {
    setCart((prev) => prev.filter((entry) => entry.product.id !== productId));
  }

  const featuredGear = useMemo(() => {
    return (
      products.find((p) => inferProductCategory(p) === "gaming-gear") ??
      products[0] ??
      null
    );
  }, [products]);

  const topUpProducts = useMemo(() => {
    return products.filter((p) => inferProductCategory(p) === "top-up");
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (
        categoryFilter !== "all" &&
        inferProductCategory(p) !== categoryFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.description ?? "").toLowerCase().includes(q)
      );
    });

    if (sortOrder === "price-asc") {
      list.sort((a, b) => a.price - b.price);
    } else if (sortOrder === "price-desc") {
      list.sort((a, b) => b.price - a.price);
    }
    return list;
  }, [products, categoryFilter, query, sortOrder]);

  const totalCartItems = cart.reduce((sum, entry) => sum + entry.quantity, 0);

  return (
    <SmoothScrollProvider>
      <div className="min-h-screen bg-[#f8faf9] text-[#18181b]">
        <BackToPortal
          moduleName="SIN STORE · Toko Online"
          moduleNumber="02"
          tone="dark"
        />

        {/* Store Header — Commerce Navy (#101C2C) */}
        <header className="sticky top-0 z-30 border-b border-white/10 bg-[#101c2c]/95 text-[#f7f8fa] backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <SinStoreLogo className="h-9 w-9 shrink-0" />
              <div>
                <p className="text-base font-bold tracking-tight text-white">
                  SIN STORE
                </p>
                <p className="text-xs text-[#a1a1aa]">
                  Gaming Gear &amp; Top Up Game · by SINGROUP
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <nav
                aria-label="Navigasi SIN STORE"
                className="inline-flex rounded-xl border border-white/15 bg-white/5 p-1"
              >
                {(
                  [
                    { id: "catalog", label: "Katalog" },
                    { id: "orders", label: "Pesanan" },
                    { id: "admin", label: "Dashboard & Admin" },
                  ] as const
                ).map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      aria-current={active ? "page" : undefined}
                      onClick={() => setActiveTab(tab.id)}
                      className={`min-h-10 rounded-[10px] px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                        active
                          ? "bg-[#3478c8] text-white"
                          : "text-[#d4d4d8] hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </nav>

              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="inline-flex min-h-11 items-center gap-2 rounded-[10px] border border-white/20 bg-white/10 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-white/15 sm:text-sm"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                <span>Keranjang</span>
                <span className="rounded-md bg-[#f29a52] px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#101c2c]">
                  {totalCartItems}
                </span>
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
          {activeTab === "catalog" && (
            <>
              {/* FEATURED GEAR HERO (Commerce Navy + Primary Blue + Commerce Orange accent) */}
              {featuredGear && (
                <section
                  aria-labelledby="featured-gear-heading"
                  className="overflow-hidden rounded-2xl bg-[#101c2c] text-[#f7f8fa]"
                >
                  <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-12 lg:items-center">
                    <div className="space-y-5 lg:col-span-7">
                      <p className="font-mono text-xs font-semibold tracking-wider text-[#f29a52]">
                        FEATURED GEAR · SIN STORE
                      </p>
                      <h1
                        id="featured-gear-heading"
                        className="text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl"
                      >
                        {featuredGear.name}
                      </h1>
                      <p className="max-w-xl text-sm leading-relaxed text-[#d4d4d8] sm:text-base">
                        {featuredGear.description}
                      </p>

                      {extractSpecTags(featuredGear).length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {extractSpecTags(featuredGear).map((tag) => (
                            <span
                              key={tag}
                              className="rounded-lg border border-white/15 bg-white/5 px-3 py-1 font-mono text-xs text-[#e4e4e7]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-4 pt-2">
                        <p className="text-2xl font-bold text-white">
                          {formatRupiah(featuredGear.price)}
                        </p>
                        <button
                          type="button"
                          disabled={featuredGear.stock <= 0}
                          onClick={() => handleAddToCart(featuredGear)}
                          className="inline-flex min-h-12 items-center justify-center rounded-[10px] bg-[#3478c8] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#2864ad] disabled:opacity-45"
                        >
                          {featuredGear.stock > 0
                            ? "+ Tambah ke Keranjang"
                            : "Stok Habis"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedProduct(featuredGear)}
                          className="inline-flex min-h-12 items-center justify-center rounded-[10px] border border-white/20 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-white/10"
                        >
                          Lihat Detail
                        </button>
                      </div>
                    </div>

                    <div className="overflow-hidden rounded-xl border border-white/10 bg-[#f8faf9] lg:col-span-5">
                      {featuredGear.image_url ? (
                        <img
                          src={featuredGear.image_url}
                          alt={featuredGear.name}
                          width={800}
                          height={600}
                          fetchPriority="high"
                          className="aspect-[4/3] h-auto w-full object-cover"
                        />
                      ) : null}
                    </div>
                  </div>
                </section>
              )}

              {/* QUICK TOP-UP GAME WIDGET */}
              {topUpProducts.length > 0 && (
                <QuickTopUpWidget
                  topUpProducts={topUpProducts}
                  onOrderComplete={fetchProducts}
                  onOpenOrders={() => setActiveTab("orders")}
                />
              )}

              {/* CATALOG TOOLBAR */}
              <section className="space-y-5 rounded-2xl border border-[#e4e4e7] bg-white p-5 sm:p-6">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div
                    role="group"
                    aria-label="Filter kategori produk SIN STORE"
                    className="flex flex-wrap gap-2"
                  >
                    {(
                      [
                        {
                          value: "all",
                          label: `Semua (${summary.totalProducts})`,
                        },
                        {
                          value: "gaming-gear",
                          label: `Alat Gaming (${summary.gamingGearCount})`,
                        },
                        {
                          value: "top-up",
                          label: `Top Up Game (${summary.topUpCount})`,
                        },
                      ] as const
                    ).map((cat) => {
                      const active = categoryFilter === cat.value;
                      return (
                        <button
                          key={cat.value}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setCategoryFilter(cat.value)}
                          className={`min-h-10 rounded-[10px] px-4 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                            active
                              ? "bg-[#3478c8] text-white"
                              : "border border-[#e4e4e7] bg-[#f8faf9] text-[#52525b] hover:bg-[#eaf2fc] hover:text-[#3478c8]"
                          }`}
                        >
                          {cat.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid gap-3 sm:grid-cols-12 lg:w-[460px]">
                    <div className="relative sm:col-span-7">
                      <label htmlFor="shop-search" className="sr-only">
                        Cari produk gaming atau top up
                      </label>
                      <Search
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717a]"
                        aria-hidden="true"
                      />
                      <input
                        id="shop-search"
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Cari keyboard, mouse, Valorant..."
                        className="min-h-11 w-full rounded-[10px] border border-[#e4e4e7] bg-[#f8faf9] py-2 pl-10 pr-3.5 text-sm text-[#18181b] placeholder:text-[#71717a]"
                      />
                    </div>

                    <div className="sm:col-span-5">
                      <label htmlFor="shop-sort" className="sr-only">
                        Urutkan produk
                      </label>
                      <select
                        id="shop-sort"
                        value={sortOrder}
                        onChange={(e) =>
                          setSortOrder(e.target.value as SortOrder)
                        }
                        className="min-h-11 w-full rounded-[10px] border border-[#e4e4e7] bg-[#f8faf9] px-3 py-2 text-sm text-[#18181b]"
                      >
                        <option value="newest">Terbaru</option>
                        <option value="price-asc">Harga Termurah</option>
                        <option value="price-desc">Harga Tertinggi</option>
                      </select>
                    </div>
                  </div>
                </div>

                {products.length > 0 && summary.topUpCount === 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#f1f5f4] pt-4">
                    <p className="text-xs text-[#52525b]">
                      Katalog masih memakai data lama? Klik tombol di kanan untuk memuat katalog lengkap SIN STORE (Alat Gaming + Top Up Game).
                    </p>
                    <button
                      type="button"
                      disabled={seeding}
                      onClick={() => void handleSeedStarter()}
                      className="min-h-10 rounded-[10px] bg-[#e0f2fe] px-3.5 py-1.5 text-xs font-medium text-[#0369a1] hover:bg-[#bae6fd] disabled:opacity-50"
                    >
                      {seeding ? "Memuat..." : "Sinkronkan Katalog SIN STORE"}
                    </button>
                  </div>
                )}
              </section>

              {error && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#fecaca] bg-[#fef2f2] p-4 text-sm text-[#b91c1c]">
                  <p>{error}</p>
                  <button
                    type="button"
                    onClick={() => void fetchProducts()}
                    className="min-h-10 rounded-[10px] border border-[#fecaca] bg-white px-3 py-1.5 text-xs font-medium text-[#b91c1c]"
                  >
                    Coba Lagi
                  </button>
                </div>
              )}

              {loading ? (
                <div className="rounded-2xl border border-[#e4e4e7] bg-white p-12 text-center text-sm text-[#52525b]">
                  Memuat katalog SIN STORE dari Supabase...
                </div>
              ) : products.length === 0 ? (
                <div className="space-y-4 rounded-2xl border border-dashed border-[#e4e4e7] bg-white p-10 text-center">
                  <div className="space-y-1">
                    <h2 className="text-base font-semibold text-[#18181b]">
                      Katalog SIN STORE di Supabase masih kosong.
                    </h2>
                    <p className="mx-auto max-w-md text-sm text-[#52525b]">
                      Muat 6 produk contoh (Keyboard Gaming, Mouse, Headset, Valorant VP, MLBB Diamonds, Steam Wallet) ke tabel{" "}
                      <code className="font-mono text-xs text-[#18181b]">
                        shop_products
                      </code>
                      .
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      disabled={seeding}
                      onClick={() => void handleSeedStarter()}
                      className="inline-flex min-h-11 items-center rounded-[10px] bg-[#3478c8] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#2864ad] disabled:opacity-50"
                    >
                      {seeding
                        ? "Mengisi Katalog SIN STORE..."
                        : "Muat 12 Produk SIN STORE ke Supabase"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("admin")}
                      className="inline-flex min-h-11 items-center rounded-[10px] border border-[#e4e4e7] bg-[#f1f5f4] px-5 py-2.5 text-sm font-medium text-[#18181b] hover:bg-[#eaf2fc] hover:text-[#3478c8]"
                    >
                      Tambah Produk Manual
                    </button>
                  </div>
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="rounded-2xl border border-[#e4e4e7] bg-white p-10 text-center">
                  <p className="text-sm font-medium text-[#18181b]">
                    Tidak ada produk yang cocok dengan filter atau pencarian saat ini.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setCategoryFilter("all");
                    }}
                    className="mt-3 inline-flex min-h-10 items-center rounded-[10px] bg-[#3478c8] px-4 py-2 text-xs font-medium text-white"
                  >
                    Tampilkan Semua Produk
                  </button>
                </div>
              ) : (
                <section aria-label="Daftar produk katalog SIN STORE">
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredProducts.map((product) => {
                      const cat = inferProductCategory(product);
                      const specs = extractSpecTags(product);
                      const isLowStock =
                        product.stock > 0 && product.stock < 5;

                      return (
                        <article
                          key={product.id}
                          className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#e4e4e7] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#3478c8]/40 hover:shadow-[0_10px_28px_-14px_rgba(16,28,44,0.14)]"
                        >
                          <div>
                            <button
                              type="button"
                              onClick={() => setSelectedProduct(product)}
                              className="block w-full overflow-hidden border-b border-[#f1f5f4] bg-[#f8faf9] text-left"
                            >
                              {product.image_url ? (
                                <img
                                  src={product.image_url}
                                  alt={product.name}
                                  width={640}
                                  height={480}
                                  loading="lazy"
                                  className="aspect-[4/3] h-auto w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                                />
                              ) : (
                                <div className="flex aspect-[4/3] items-center justify-center text-xs text-[#71717a]">
                                  Tanpa Foto
                                </div>
                              )}
                            </button>

                            <div className="space-y-3 p-5">
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className={`rounded-md px-2.5 py-0.5 text-[11px] font-medium ${
                                    cat === "top-up"
                                      ? "bg-[#e0f2fe] text-[#0369a1]"
                                      : "bg-[#eaf2fc] text-[#3478c8]"
                                  }`}
                                >
                                  {CATEGORY_LABEL[cat]}
                                </span>
                                <span
                                  className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                                    product.stock === 0
                                      ? "bg-[#fee2e2] text-[#b91c1c]"
                                      : isLowStock
                                        ? "bg-[#fef3c7] text-[#b45309]"
                                        : "bg-[#f1f5f4] text-[#52525b]"
                                  }`}
                                >
                                  {product.stock === 0
                                    ? "Stok Habis"
                                    : isLowStock
                                      ? `Sisa ${product.stock}`
                                      : `Stok ${product.stock}`}
                                </span>
                              </div>

                              <h2 className="text-base font-semibold text-[#18181b]">
                                {product.name}
                              </h2>

                              {specs.length > 0 && (
                                <div className="flex flex-wrap gap-1.5">
                                  {specs.map((spec) => (
                                    <span
                                      key={spec}
                                      className="rounded-md border border-[#e4e4e7] bg-[#f8faf9] px-2 py-0.5 font-mono text-[10px] text-[#52525b]"
                                    >
                                      {spec}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="space-y-3 border-t border-[#f1f5f4] p-5 pt-4">
                            <p className="text-lg font-bold text-[#18181b]">
                              {formatRupiah(product.price)}
                            </p>
                            <div className="grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={() => setSelectedProduct(product)}
                                className="min-h-11 rounded-[10px] border border-[#e4e4e7] bg-[#f1f5f4] px-3 py-2 text-xs font-medium text-[#18181b] transition-colors hover:bg-[#eaf2fc] hover:text-[#3478c8]"
                              >
                                Detail
                              </button>
                              <button
                                type="button"
                                disabled={product.stock <= 0}
                                onClick={() => handleAddToCart(product)}
                                className="min-h-11 rounded-[10px] bg-[#3478c8] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2864ad] disabled:opacity-45"
                              >
                                {cat === "top-up" ? "+ Top Up" : "+ Keranjang"}
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              )}
            </>
          )}

          {activeTab === "orders" && (
            <div className="space-y-8">
              <StoreSummaryBar summary={summary} loading={loading} />
              <OrdersPanel />
            </div>
          )}

          {activeTab === "admin" && (
            <div className="space-y-8">
              <StoreSummaryBar summary={summary} loading={loading} />
              <AdminProductsPanel
                products={products}
                onRefresh={fetchProducts}
                onSeed={handleSeedStarter}
                seeding={seeding}
              />
            </div>
          )}
        </main>

        {/* Instant Cart Toast Feedback */}
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-40 flex items-center gap-3 rounded-xl border border-white/15 bg-[#18181b] px-4 py-3 text-xs font-medium text-white shadow-lg"
          >
            <CheckCircle2
              className="h-4 w-4 shrink-0 text-[#93c5fd]"
              aria-hidden="true"
            />
            <span>{toastMessage}</span>
            <button
              type="button"
              onClick={() => {
                setToastMessage(null);
                setCartOpen(true);
              }}
              className="rounded-md bg-[#3478c8] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#2864ad]"
            >
              Lihat
            </button>
          </div>
        )}

        <ProductDetailModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
        />

        <CartDrawer
          open={cartOpen}
          items={cart}
          onClose={() => setCartOpen(false)}
          onUpdateQty={handleUpdateCartQty}
          onRemove={handleRemoveFromCart}
          onCheckoutSuccess={() => {
            setCart([]);
            void fetchProducts();
          }}
        />
      </div>
    </SmoothScrollProvider>
  );
}
