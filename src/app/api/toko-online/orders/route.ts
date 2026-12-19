import { NextResponse } from "next/server";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import { checkRateLimit } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

const ALLOWED_STATUSES = ["PENDING", "PAID", "SHIPPED", "COMPLETED", "CANCELLED"];

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase belum dikonfigurasi." },
      { status: 503 }
    );
  }

  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("shop_orders")
      .select(
        `
        id,
        customer_name,
        status,
        total_amount,
        created_at,
        items:shop_order_items (
          id,
          order_id,
          product_id,
          quantity,
          price,
          product:shop_products (
            name,
            image_url
          )
        )
      `
      )
      .order("created_at", { ascending: false })
      .limit(30);

    if (error) {
      return NextResponse.json(
        { error: `Gagal memuat riwayat pesanan: ${error.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({ orders: data ?? [] });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Terjadi kesalahan server.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const limit = checkRateLimit(request, "toko-online:orders", 20, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Terlalu banyak permintaan checkout. Coba lagi dalam ${limit.retryAfterSec} detik.`,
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
      customerName?: unknown;
      items?: Array<{ productId?: unknown; quantity?: unknown }>;
    };

    const customerName =
      typeof body.customerName === "string" ? body.customerName.trim() : "";

    if (!customerName || customerName.length > 160) {
      return NextResponse.json(
        { error: "Nama pemesan wajib diisi (maksimal 160 karakter)." },
        { status: 400 }
      );
    }

    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json(
        { error: "Keranjang belanja masih kosong." },
        { status: 400 }
      );
    }

    const requestedItems = body.items.map((entry) => ({
      productId:
        typeof entry.productId === "string" ? entry.productId.trim() : "",
      quantity: Math.floor(Number(entry.quantity)),
    }));

    if (
      requestedItems.some(
        (item) =>
          !item.productId || !Number.isFinite(item.quantity) || item.quantity <= 0
      )
    ) {
      return NextResponse.json(
        { error: "Data item keranjang tidak valid." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseClient();
    const productIds = requestedItems.map((i) => i.productId);

    const { data: dbProducts, error: productErr } = await supabase
      .from("shop_products")
      .select("id, name, price, stock")
      .in("id", productIds);

    if (productErr || !dbProducts) {
      return NextResponse.json(
        { error: `Gagal memverifikasi stok produk: ${productErr?.message}` },
        { status: 500 }
      );
    }

    const productMap = new Map(dbProducts.map((p) => [p.id, p]));
    let totalAmount = 0;

    for (const item of requestedItems) {
      const product = productMap.get(item.productId);
      if (!product) {
        return NextResponse.json(
          { error: "Salah satu produk tidak ditemukan di database." },
          { status: 404 }
        );
      }
      if (product.stock < item.quantity) {
        return NextResponse.json(
          {
            error: `Stok "${product.name}" tidak mencukupi (tersisa ${product.stock}).`,
          },
          { status: 400 }
        );
      }
      totalAmount += product.price * item.quantity;
    }

    const { data: order, error: orderErr } = await supabase
      .from("shop_orders")
      .insert([
        {
          customer_name: customerName,
          status: "PENDING",
          total_amount: totalAmount,
        },
      ])
      .select("id, customer_name, status, total_amount, created_at")
      .single();

    if (orderErr || !order) {
      return NextResponse.json(
        { error: `Gagal membuat pesanan: ${orderErr?.message}` },
        { status: 500 }
      );
    }

    const orderItemsPayload = requestedItems.map((item) => {
      const product = productMap.get(item.productId)!;
      return {
        order_id: order.id,
        product_id: product.id,
        quantity: item.quantity,
        price: product.price,
      };
    });

    const { error: itemsErr } = await supabase
      .from("shop_order_items")
      .insert(orderItemsPayload);

    if (itemsErr) {
      return NextResponse.json(
        { error: `Gagal menyimpan rincian pesanan: ${itemsErr.message}` },
        { status: 500 }
      );
    }

    // Kurangi stok masing-masing produk di Supabase dan cek error
    for (const item of requestedItems) {
      const product = productMap.get(item.productId)!;
      const { error: stockUpdateErr } = await supabase
        .from("shop_products")
        .update({
          stock: Math.max(0, product.stock - item.quantity),
          updated_at: new Date().toISOString(),
        })
        .eq("id", product.id);

      if (stockUpdateErr) {
        return NextResponse.json(
          {
            error: `Pesanan tercatat, namun gagal memperbarui stok "${product.name}": ${stockUpdateErr.message}`,
          },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Payload checkout tidak valid.";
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
    const body = (await request.json()) as { id?: unknown; status?: unknown };
    const id = typeof body.id === "string" ? body.id.trim() : "";
    const status =
      typeof body.status === "string" ? body.status.trim().toUpperCase() : "";

    if (!id || !ALLOWED_STATUSES.includes(status)) {
      return NextResponse.json(
        { error: "ID pesanan atau status tidak valid." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("shop_orders")
      .update({ status })
      .eq("id", id)
      .select("id, customer_name, status, total_amount, created_at")
      .single();

    if (error) {
      return NextResponse.json(
        { error: `Gagal memperbarui status pesanan: ${error.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({ order: data });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Payload tidak valid.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
