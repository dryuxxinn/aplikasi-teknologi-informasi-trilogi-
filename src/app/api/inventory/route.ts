import { NextResponse } from "next/server";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import { checkRateLimit } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

const LOW_STOCK_THRESHOLD = 5;

const STARTER_ITEMS = [
  {
    sku: "INV-KB-001",
    name: "Mechanical Keyboard 65% Chassis",
    category: "Perangkat Input",
    quantity: 24,
    unit: "unit",
  },
  {
    sku: "INV-MS-002",
    name: "Wireless Esports Mouse Sensor Pack",
    category: "Perangkat Input",
    quantity: 4,
    unit: "unit",
  },
  {
    sku: "INV-MN-003",
    name: "Monitor IPS 27 Inch 144Hz",
    category: "Display",
    quantity: 12,
    unit: "unit",
  },
  {
    sku: "INV-CB-004",
    name: "Kabel USB-C Braided 2 Meter",
    category: "Aksesoris",
    quantity: 0,
    unit: "pcs",
  },
  {
    sku: "INV-HS-005",
    name: "Studio Wireless Headset Cushion",
    category: "Audio",
    quantity: 3,
    unit: "pasang",
  },
  {
    sku: "INV-RT-006",
    name: "Gigabit Ethernet Switch 8-Port",
    category: "Jaringan",
    quantity: 16,
    unit: "unit",
  },
  {
    sku: "INV-SS-007",
    name: "NVMe SSD PCIe Gen4 1TB",
    category: "Komponen PC",
    quantity: 19,
    unit: "pcs",
  },
  {
    sku: "INV-RM-008",
    name: "RAM DDR5 32GB Kit (2x16GB) 5600MHz",
    category: "Komponen PC",
    quantity: 11,
    unit: "kit",
  },
  {
    sku: "INV-WC-009",
    name: "Webcam Full HD 1080p 60fps",
    category: "Audio",
    quantity: 8,
    unit: "unit",
  },
  {
    sku: "INV-MP-010",
    name: "Deskmat Micro-Weave XXL 900x400mm",
    category: "Aksesoris",
    quantity: 32,
    unit: "pcs",
  },
  {
    sku: "INV-AP-011",
    name: "Wi-Fi 6 Dual-Band Access Point",
    category: "Jaringan",
    quantity: 5,
    unit: "unit",
  },
  {
    sku: "INV-DP-012",
    name: "Kabel DisplayPort 1.4 Gold Plated",
    category: "Aksesoris",
    quantity: 0,
    unit: "pcs",
  },
  {
    sku: "INV-MA-013",
    name: "Monitor Arm Gas Spring Dual Clamp",
    category: "Display",
    quantity: 14,
    unit: "unit",
  },
  {
    sku: "INV-UP-014",
    name: "UPS Backup Power 1200VA AVR",
    category: "Komponen PC",
    quantity: 7,
    unit: "unit",
  },
];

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
    const [itemsRes, movementsRes] = await Promise.all([
      supabase
        .from("inv_items")
        .select("id, sku, name, category, quantity, unit, updated_at")
        .order("updated_at", { ascending: false }),
      supabase
        .from("inv_movements")
        .select(
          `
          id,
          item_id,
          type,
          quantity,
          note,
          created_at,
          item:inv_items (
            sku,
            name,
            unit
          )
        `
        )
        .order("created_at", { ascending: false })
        .limit(50),
    ]);

    if (itemsRes.error) {
      return NextResponse.json(
        { error: `Gagal memuat data barang: ${itemsRes.error.message}` },
        { status: 500 }
      );
    }

    const items = itemsRes.data ?? [];
    const movements = movementsRes.data ?? [];

    const totalProducts = items.length;
    const totalStockUnits = items.reduce((sum, item) => sum + item.quantity, 0);
    const lowStockItems = items.filter(
      (item) => item.quantity > 0 && item.quantity <= LOW_STOCK_THRESHOLD
    );
    const outOfStockItems = items.filter((item) => item.quantity === 0);

    return NextResponse.json({
      items,
      movements,
      metrics: {
        totalProducts,
        totalStockUnits,
        lowStockCount: lowStockItems.length,
        outOfStockCount: outOfStockItems.length,
        lowStockThreshold: LOW_STOCK_THRESHOLD,
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Terjadi kesalahan server.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const limit = checkRateLimit(request, "inventory:post", 30, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Terlalu banyak permintaan. Coba lagi dalam ${limit.retryAfterSec} detik.`,
      },
      { status: 429 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase belum dikonfigurasi." },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as {
      action?: unknown;
      sku?: unknown;
      name?: unknown;
      category?: unknown;
      quantity?: unknown;
      unit?: unknown;
      item_id?: unknown;
      type?: unknown;
      note?: unknown;
    };

    const supabase = getSupabaseClient();

    if (body.action === "seed") {
      const { data, error } = await supabase
        .from("inv_items")
        .upsert(STARTER_ITEMS, { onConflict: "sku" })
        .select("id, sku, name, category, quantity, unit, updated_at");

      if (error) {
        return NextResponse.json(
          { error: `Gagal mengisi data contoh inventaris: ${error.message}` },
          { status: 500 }
        );
      }

      const { count: existingMovements } = await supabase
        .from("inv_movements")
        .select("id", { count: "exact", head: true });

      if ((existingMovements ?? 0) === 0 && data && data.length > 0) {
        const seedMovements = data
          .filter((item) => item.quantity > 0)
          .slice(0, 6)
          .map((item) => ({
            item_id: item.id,
            type: "IN" as const,
            quantity: item.quantity,
            note: "Stok awal gudang (seed data)",
          }));
        if (seedMovements.length > 0) {
          await supabase.from("inv_movements").insert(seedMovements);
        }
      }

      return NextResponse.json({ items: data ?? [] }, { status: 201 });
    }

    if (body.action === "movement") {
      const itemId = typeof body.item_id === "string" ? body.item_id.trim() : "";
      const type = body.type === "OUT" ? "OUT" : body.type === "IN" ? "IN" : "";
      const qty = Math.floor(Number(body.quantity));
      const note = typeof body.note === "string" ? body.note.trim() : "";

      if (!itemId || !type) {
        return NextResponse.json(
          { error: "Produk dan jenis transaksi (IN/OUT) wajib dipilih." },
          { status: 400 }
        );
      }

      if (!Number.isFinite(qty) || qty <= 0) {
        return NextResponse.json(
          { error: "Jumlah barang harus berupa angka positif lebih dari 0." },
          { status: 400 }
        );
      }

      const { data: currentItem, error: fetchErr } = await supabase
        .from("inv_items")
        .select("id, name, quantity")
        .eq("id", itemId)
        .single();

      if (fetchErr || !currentItem) {
        return NextResponse.json(
          { error: "Data barang tidak ditemukan di database." },
          { status: 404 }
        );
      }

      if (type === "OUT" && qty > currentItem.quantity) {
        return NextResponse.json(
          {
            error: `Stok "${currentItem.name}" tidak mencukupi. Stok saat ini ${currentItem.quantity}, tidak boleh menjadi negatif.`,
          },
          { status: 400 }
        );
      }

      const nextQuantity =
        type === "IN" ? currentItem.quantity + qty : currentItem.quantity - qty;

      const { data: movement, error: movErr } = await supabase
        .from("inv_movements")
        .insert([
          {
            item_id: itemId,
            type,
            quantity: qty,
            note: note || null,
          },
        ])
        .select("id, item_id, type, quantity, note, created_at")
        .single();

      if (movErr) {
        return NextResponse.json(
          { error: `Gagal mencatat pergerakan stok: ${movErr.message}` },
          { status: 500 }
        );
      }

      const { error: updateErr } = await supabase
        .from("inv_items")
        .update({
          quantity: nextQuantity,
          updated_at: new Date().toISOString(),
        })
        .eq("id", itemId);

      if (updateErr) {
        return NextResponse.json(
          { error: `Gagal memperbarui stok barang: ${updateErr.message}` },
          { status: 500 }
        );
      }

      return NextResponse.json(
        { movement, newQuantity: nextQuantity },
        { status: 201 }
      );
    }

    // Default action: create_item
    const sku =
      typeof body.sku === "string" ? body.sku.trim().toUpperCase() : "";
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const category =
      typeof body.category === "string" ? body.category.trim() : "";
    const unit =
      typeof body.unit === "string" && body.unit.trim()
        ? body.unit.trim()
        : "pcs";
    const quantity = Math.floor(Number(body.quantity ?? 0));

    if (
      !sku ||
      !name ||
      !category ||
      sku.length > 64 ||
      name.length > 150 ||
      category.length > 80
    ) {
      return NextResponse.json(
        { error: "SKU, nama barang, dan kategori wajib diisi dengan panjang valid." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(quantity) || quantity < 0) {
      return NextResponse.json(
        { error: "Stok awal tidak boleh bernilai negatif." },
        { status: 400 }
      );
    }

    const { data: created, error: createErr } = await supabase
      .from("inv_items")
      .insert([{ sku, name, category, quantity, unit }])
      .select("id, sku, name, category, quantity, unit, updated_at")
      .single();

    if (createErr) {
      return NextResponse.json(
        {
          error: createErr.message.includes("duplicate")
            ? `SKU "${sku}" sudah digunakan. Gunakan kode SKU yang unik.`
            : `Gagal menyimpan barang baru: ${createErr.message}`,
        },
        { status: 400 }
      );
    }

    if (created && quantity > 0) {
      await supabase.from("inv_movements").insert([
        {
          item_id: created.id,
          type: "IN",
          quantity,
          note: "Stok awal registrasi barang",
        },
      ]);
    }

    return NextResponse.json({ item: created }, { status: 201 });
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
      { error: "Parameter id barang wajib disertakan." },
      { status: 400 }
    );
  }

  try {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from("inv_items").delete().eq("id", id);

    if (error) {
      return NextResponse.json(
        { error: `Gagal menghapus barang: ${error.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({ deletedId: id });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Terjadi kesalahan server.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
