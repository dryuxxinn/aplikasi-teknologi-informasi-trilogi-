import { NextResponse } from "next/server";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import { inferProductCategory } from "@/modules/toko-online/types";

export const dynamic = "force-dynamic";

const OLD_DEMO_SLUGS = [
  "sora-mechanical-keyboard-75",
  "kumo-matte-ceramic-mug",
  "luma-architectural-desk-lamp",
  "mori-insulated-tumbler-500ml",
];

const SIN_STORE_STARTER_PRODUCTS = [
  {
    name: "SIN Apex 65% Mechanical Gaming Keyboard",
    slug: "gear-sin-apex-65-keyboard",
    description:
      "Keyboard gaming mekanikal 65% hot-swappable dengan linear switch responsif, keycap PBT double-shot, dan polling rate 1000Hz untuk kompetitif.",
    price: 949000,
    stock: 15,
    image_url: "/images/shop/gaming-keyboard.jpg",
  },
  {
    name: "SIN Pulse Ultralight Wireless Gaming Mouse",
    slug: "gear-sin-pulse-wireless-mouse",
    description:
      "Mouse gaming nirkabel 54 gram dengan sensor optik 26.000 DPI, koneksi 2.4GHz ultra-rendah latensi, dan baterai tahan hingga 70 jam.",
    price: 685000,
    stock: 20,
    image_url: "/images/shop/gaming-mouse.svg",
  },
  {
    name: "SIN Echo Studio Wireless Gaming Headset",
    slug: "gear-sin-echo-wireless-headset",
    description:
      "Headset gaming nirkabel dengan driver 50mm presisi tinggi, bantalan memory foam nyaman, dan mikrofon detachable peredam bising.",
    price: 799000,
    stock: 11,
    image_url: "/images/shop/gaming-headset.jpg",
  },
  {
    name: "SIN Pro TKL Rapid Trigger Keyboard",
    slug: "gear-sin-pro-tkl-rapid-trigger",
    description:
      "Keyboard TKL switch magnetik Hall-Effect dengan aktuasi yang dapat diatur 0.1mm hingga 4.0mm dan polling rate 1000Hz.",
    price: 1390000,
    stock: 7,
    image_url: "/images/shop/gaming-keyboard.jpg",
  },
  {
    name: "SIN Glide Esports Mouse 4K Polling",
    slug: "gear-sin-glide-mouse-4k",
    description:
      "Mouse esports simetris 54 gram dengan dongle 2.4GHz 4000Hz, optical switch bebas double-click, dan skates PTFE murni.",
    price: 825000,
    stock: 4,
    image_url: "/images/shop/gaming-mouse.svg",
  },
  {
    name: "SIN Studio ANC Gaming Headset Pro",
    slug: "gear-sin-anc-headset-pro",
    description:
      "Headset dual-mode 2.4GHz dan Bluetooth dengan driver 50mm, bantalan memory foam dingin, dan Active Noise Cancellation.",
    price: 1150000,
    stock: 9,
    image_url: "/images/shop/gaming-headset.jpg",
  },
  {
    name: "Top Up Valorant 1.000 VP (Region ID)",
    slug: "topup-valorant-1000-vp",
    description:
      "Pengisian instan 1.000 Valorant Points resmi Region Indonesia. Sertakan Riot ID & Tagline pada kolom Game ID saat checkout.",
    price: 112000,
    stock: 100,
    image_url: "/images/shop/game-topup.jpg",
  },
  {
    name: "Top Up Valorant 2.050 VP (Region ID)",
    slug: "topup-valorant-2050-vp",
    description:
      "Paket hemat 2.050 Valorant Points resmi Region Indonesia, proses instan 1–5 menit langsung masuk ke akun Riot Anda.",
    price: 224000,
    stock: 90,
    image_url: "/images/shop/game-topup.jpg",
  },
  {
    name: "Top Up Mobile Legends 514 Diamonds",
    slug: "topup-mlbb-514-diamonds",
    description:
      "Paket 514 Diamonds Mobile Legends proses cepat 1–5 menit. Masukkan User ID dan Zone ID pada kolom Game ID saat checkout.",
    price: 138000,
    stock: 100,
    image_url: "/images/shop/game-topup.jpg",
  },
  {
    name: "Top Up MLBB Weekly Diamond Pass",
    slug: "topup-mlbb-weekly-diamond-pass",
    description:
      "Langganan Weekly Diamond Pass Mobile Legends resmi Region Indonesia, instan aktif setelah pembayaran terkonfirmasi.",
    price: 29000,
    stock: 150,
    image_url: "/images/shop/game-topup.jpg",
  },
  {
    name: "Top Up Steam Wallet Code IDR 120.000",
    slug: "topup-steam-wallet-120k",
    description:
      "Kode voucher resmi Steam Wallet senilai Rp 120.000 untuk pembelian game PC, DLC, dan item Community Market di Region Indonesia.",
    price: 126000,
    stock: 80,
    image_url: "/images/shop/game-topup.jpg",
  },
  {
    name: "Top Up Genshin Impact 980 Genesis Crystals",
    slug: "topup-genshin-980-genesis",
    description:
      "Pengisian instan 980 Genesis Crystals + bonus resmi untuk Server Asia. Sertakan UID dan Server pada kolom Game ID.",
    price: 235000,
    stock: 60,
    image_url: "/images/shop/game-topup.jpg",
  },
];

function makeSlug(name: string, category: string): string {
  const prefix = category === "top-up" ? "topup" : "gear";
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 42);
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${prefix}-${base || "produk"}-${suffix}`;
}

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "Supabase belum dikonfigurasi. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY di .env.local.",
      },
      { status: 503 }
    );
  }

  try {
    const supabase = getSupabaseClient();
    const [productsRes, ordersRes] = await Promise.all([
      supabase
        .from("shop_products")
        .select(
          "id, name, slug, description, price, stock, image_url, created_at, updated_at"
        )
        .order("created_at", { ascending: false }),
      supabase.from("shop_orders").select("id, status, total_amount"),
    ]);

    if (productsRes.error) {
      return NextResponse.json(
        {
          error: `Gagal memuat produk dari Supabase: ${productsRes.error.message}`,
        },
        { status: 500 }
      );
    }

    const products = productsRes.data ?? [];
    const orders = ordersRes.data ?? [];

    let gamingGearCount = 0;
    let topUpCount = 0;
    let totalStock = 0;

    for (const product of products) {
      totalStock += product.stock;
      if (inferProductCategory(product) === "top-up") {
        topUpCount += 1;
      } else {
        gamingGearCount += 1;
      }
    }

    const totalOrders = orders.length;
    const pendingOrders = orders.filter((o) => o.status === "PENDING").length;
    const totalRevenue = orders
      .filter((o) => o.status !== "CANCELLED")
      .reduce((sum, o) => sum + (o.total_amount ?? 0), 0);

    return NextResponse.json({
      products,
      summary: {
        totalProducts: products.length,
        gamingGearCount,
        topUpCount,
        totalStock,
        totalOrders,
        pendingOrders,
        totalRevenue,
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Terjadi kesalahan server.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase belum dikonfigurasi." },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as {
      action?: unknown;
      name?: unknown;
      category?: unknown;
      description?: unknown;
      price?: unknown;
      stock?: unknown;
      image_url?: unknown;
    };

    const supabase = getSupabaseClient();

    if (body.action === "seed") {
      // Bersihkan produk demo lama jika belum pernah dipakai pada pesanan
      await supabase
        .from("shop_products")
        .delete()
        .in("slug", OLD_DEMO_SLUGS);

      const { data, error } = await supabase
        .from("shop_products")
        .upsert(SIN_STORE_STARTER_PRODUCTS, { onConflict: "slug" })
        .select(
          "id, name, slug, description, price, stock, image_url, created_at, updated_at"
        );

      if (error) {
        return NextResponse.json(
          { error: `Gagal memuat katalog SIN STORE: ${error.message}` },
          { status: 500 }
        );
      }

      return NextResponse.json({ products: data ?? [] }, { status: 201 });
    }

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const category =
      body.category === "top-up" ? "top-up" : "gaming-gear";
    const description =
      typeof body.description === "string" ? body.description.trim() : "";
    const price = Number(body.price);
    const stock = Number(body.stock);
    const imageUrl =
      typeof body.image_url === "string" && body.image_url.trim().length > 0
        ? body.image_url.trim()
        : null;

    if (!name) {
      return NextResponse.json(
        { error: "Nama produk wajib diisi." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(price) || price <= 0) {
      return NextResponse.json(
        { error: "Harga produk harus berupa angka lebih dari 0." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(stock) || stock < 0) {
      return NextResponse.json(
        { error: "Stok produk tidak boleh kurang dari 0." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("shop_products")
      .insert([
        {
          name,
          slug: makeSlug(name, category),
          description: description || null,
          price: Math.round(price),
          stock: Math.floor(stock),
          image_url: imageUrl,
        },
      ])
      .select(
        "id, name, slug, description, price, stock, image_url, created_at, updated_at"
      )
      .single();

    if (error) {
      return NextResponse.json(
        { error: `Gagal menyimpan produk: ${error.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({ product: data }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Payload permintaan tidak valid.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase belum dikonfigurasi." },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as {
      id?: unknown;
      name?: unknown;
      description?: unknown;
      price?: unknown;
      stock?: unknown;
    };

    const id = typeof body.id === "string" ? body.id.trim() : "";
    if (!id) {
      return NextResponse.json(
        { error: "ID produk wajib disertakan." },
        { status: 400 }
      );
    }

    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    if (typeof body.name === "string" && body.name.trim()) {
      updates.name = body.name.trim();
    }
    if (typeof body.description === "string") {
      updates.description = body.description.trim() || null;
    }
    if (body.price !== undefined) {
      const price = Number(body.price);
      if (!Number.isFinite(price) || price <= 0) {
        return NextResponse.json(
          { error: "Harga produk harus lebih dari 0." },
          { status: 400 }
        );
      }
      updates.price = Math.round(price);
    }
    if (body.stock !== undefined) {
      const stock = Number(body.stock);
      if (!Number.isFinite(stock) || stock < 0) {
        return NextResponse.json(
          { error: "Stok tidak boleh negatif." },
          { status: 400 }
        );
      }
      updates.stock = Math.floor(stock);
    }

    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("shop_products")
      .update(updates)
      .eq("id", id)
      .select(
        "id, name, slug, description, price, stock, image_url, created_at, updated_at"
      )
      .single();

    if (error) {
      return NextResponse.json(
        { error: `Gagal memperbarui produk: ${error.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({ product: data });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Payload permintaan tidak valid.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase belum dikonfigurasi." },
      { status: 503 }
    );
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id")?.trim();
  if (!id) {
    return NextResponse.json(
      { error: "Parameter id wajib disertakan." },
      { status: 400 }
    );
  }

  try {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from("shop_products")
      .delete()
      .eq("id", id);

    if (error) {
      return NextResponse.json(
        {
          error: error.message.includes("foreign key")
            ? "Produk tidak dapat dihapus karena sudah tercatat pada riwayat pesanan."
            : `Gagal menghapus produk: ${error.message}`,
        },
        { status: 400 }
      );
    }

    return NextResponse.json({ deletedId: id });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Terjadi kesalahan server.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
