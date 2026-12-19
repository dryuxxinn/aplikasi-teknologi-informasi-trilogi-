import { NextResponse } from "next/server";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import { checkRateLimit, maskEmail } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

const STARTER_EVENTS = [
  {
    title: "Jakarta Tech & Cloud Summit 2026",
    venue: "Balai Kartini Convention Hall, Jakarta Selatan",
    event_date: "2026-12-20T09:00:00+07:00",
    price: 250000,
    quota: 120,
  },
  {
    title: "SINGROUP Esports Arena: Valorant Open Cup",
    venue: "Tennis Indoor Senayan, Jakarta Pusat",
    event_date: "2026-12-27T13:00:00+07:00",
    price: 150000,
    quota: 200,
  },
  {
    title: "Workshop Modern Web & Next.js Architecture",
    venue: "Auditorium Universitas Trilogi, Jakarta Selatan",
    event_date: "2027-01-10T09:30:00+07:00",
    price: 75000,
    quota: 60,
  },
  {
    title: "Nusantara Indie Soundscape Live",
    venue: "M Bloc Space Live House, Jakarta Selatan",
    event_date: "2027-01-18T19:00:00+07:00",
    price: 185000,
    quota: 85,
  },
  {
    title: "Indonesia UI/UX & Product Design Conference",
    venue: "Kasablanka Hall, Jakarta Selatan",
    event_date: "2027-01-24T09:00:00+07:00",
    price: 320000,
    quota: 140,
  },
  {
    title: "Trilogi Campus Hackathon 24-Hour Build",
    venue: "Gedung Utama Universitas Trilogi, Kalibata",
    event_date: "2027-02-06T08:00:00+07:00",
    price: 50000,
    quota: 80,
  },
  {
    title: "Cyber Security & Capture The Flag National Finals",
    venue: "ICE BSD Hall 3, Tangerang",
    event_date: "2027-02-14T10:00:00+07:00",
    price: 125000,
    quota: 95,
  },
  {
    title: "Startup Founder & Investor Demo Day",
    venue: "Menara Mandiri Assembly Hall, Sudirman",
    event_date: "2027-02-21T13:30:00+07:00",
    price: 200000,
    quota: 0,
  },
  {
    title: "Acoustic Night & Creative Market Kemang",
    venue: "Como Park Courtyard, Kemang Jakarta",
    event_date: "2027-03-01T17:30:00+07:00",
    price: 95000,
    quota: 110,
  },
  {
    title: "PostgreSQL & Supabase Production Bootcamp",
    venue: "Block71 Jakarta, Kuningan",
    event_date: "2027-03-08T09:00:00+07:00",
    price: 160000,
    quota: 45,
  },
];

function generateBookingCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `TKT-${code}`;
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
    const [eventsRes, bookingsRes] = await Promise.all([
      supabase
        .from("ticket_events")
        .select("id, title, venue, event_date, price, quota")
        .order("event_date", { ascending: true }),
      supabase
        .from("ticket_bookings")
        .select(
          `
          id,
          event_id,
          buyer_name,
          buyer_email,
          quantity,
          booking_code,
          created_at,
          event:ticket_events (
            title,
            venue,
            event_date,
            price
          )
        `
        )
        .order("created_at", { ascending: false })
        .limit(50),
    ]);

    if (eventsRes.error) {
      return NextResponse.json(
        { error: `Gagal memuat daftar event: ${eventsRes.error.message}` },
        { status: 500 }
      );
    }

    const safeBookings = (bookingsRes.data ?? []).map((row) => ({
      ...row,
      buyer_email: maskEmail(row.buyer_email),
    }));

    return NextResponse.json({
      events: eventsRes.data ?? [],
      bookings: safeBookings,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Terjadi kesalahan server.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const limit = checkRateLimit(request, "tiket:post", 25, 60_000);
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
      title?: unknown;
      venue?: unknown;
      event_date?: unknown;
      price?: unknown;
      quota?: unknown;
      event_id?: unknown;
      buyer_name?: unknown;
      buyer_email?: unknown;
      quantity?: unknown;
    };

    const supabase = getSupabaseClient();

    if (body.action === "seed") {
      const { data: existing } = await supabase
        .from("ticket_events")
        .select("title");
      const existingTitles = new Set((existing ?? []).map((e) => e.title));
      const toInsert = STARTER_EVENTS.filter(
        (e) => !existingTitles.has(e.title)
      );

      if (toInsert.length > 0) {
        const { error } = await supabase.from("ticket_events").insert(toInsert);
        if (error) {
          return NextResponse.json(
            { error: `Gagal memuat event contoh: ${error.message}` },
            { status: 500 }
          );
        }
      }

      const { data: allEvents } = await supabase
        .from("ticket_events")
        .select("id, title, venue, event_date, price, quota")
        .order("event_date", { ascending: true });

      return NextResponse.json({ events: allEvents ?? [] }, { status: 201 });
    }

    if (body.action === "book") {
      const eventId =
        typeof body.event_id === "string" ? body.event_id.trim() : "";
      const buyerName =
        typeof body.buyer_name === "string" ? body.buyer_name.trim() : "";
      const buyerEmail =
        typeof body.buyer_email === "string" ? body.buyer_email.trim() : "";
      const quantity = Math.floor(Number(body.quantity ?? 1));

      if (!eventId || !buyerName || !buyerEmail) {
        return NextResponse.json(
          { error: "Event, nama pembeli, dan email wajib diisi." },
          { status: 400 }
        );
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyerEmail)) {
        return NextResponse.json(
          { error: "Format email pembeli tidak valid." },
          { status: 400 }
        );
      }

      if (!Number.isFinite(quantity) || quantity <= 0 || quantity > 10) {
        return NextResponse.json(
          { error: "Jumlah tiket harus antara 1 sampai 10 per transaksi." },
          { status: 400 }
        );
      }

      const { data: ev, error: evErr } = await supabase
        .from("ticket_events")
        .select("id, title, quota")
        .eq("id", eventId)
        .single();

      if (evErr || !ev) {
        return NextResponse.json(
          { error: "Event tidak ditemukan." },
          { status: 404 }
        );
      }

      if (ev.quota < quantity) {
        return NextResponse.json(
          {
            error: `Kuota tiket "${ev.title}" tidak mencukupi (tersisa ${ev.quota}).`,
          },
          { status: 400 }
        );
      }

      let booking = null;
      let lastErr: string | null = null;

      for (let attempt = 0; attempt < 5; attempt++) {
        const bookingCode = generateBookingCode();
        const { data: inserted, error: bookErr } = await supabase
          .from("ticket_bookings")
          .insert([
            {
              event_id: eventId,
              buyer_name: buyerName.slice(0, 120),
              buyer_email: buyerEmail.slice(0, 160),
              quantity,
              booking_code: bookingCode,
            },
          ])
          .select(
            "id, event_id, buyer_name, buyer_email, quantity, booking_code, created_at"
          )
          .single();

        if (!bookErr && inserted) {
          booking = inserted;
          break;
        }
        lastErr = bookErr?.message ?? "Gagal membuat kode booking.";
        if (!lastErr.includes("duplicate")) break;
      }

      if (!booking) {
        return NextResponse.json(
          { error: `Gagal memproses pemesanan tiket: ${lastErr}` },
          { status: 500 }
        );
      }

      const { error: quotaErr } = await supabase
        .from("ticket_events")
        .update({ quota: ev.quota - quantity })
        .eq("id", eventId);

      if (quotaErr) {
        return NextResponse.json(
          { error: `Gagal memperbarui kuota event: ${quotaErr.message}` },
          { status: 500 }
        );
      }

      return NextResponse.json(
        { booking: { ...booking, buyer_email: maskEmail(booking.buyer_email) } },
        { status: 201 }
      );
    }

    // Default action: create event
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const venue = typeof body.venue === "string" ? body.venue.trim() : "";
    const eventDate =
      typeof body.event_date === "string" ? body.event_date.trim() : "";
    const price = Math.round(Number(body.price));
    const quota = Math.floor(Number(body.quota));

    if (!title || !venue || !eventDate) {
      return NextResponse.json(
        { error: "Judul event, lokasi, dan tanggal wajib diisi." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(price) || price < 0) {
      return NextResponse.json(
        { error: "Harga tiket tidak boleh negatif." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(quota) || quota <= 0) {
      return NextResponse.json(
        { error: "Kuota tiket harus lebih dari 0." },
        { status: 400 }
      );
    }

    const { data: created, error: createErr } = await supabase
      .from("ticket_events")
      .insert([{ title, venue, event_date: eventDate, price, quota }])
      .select("id, title, venue, event_date, price, quota")
      .single();

    if (createErr) {
      return NextResponse.json(
        { error: `Gagal menambahkan event: ${createErr.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({ event: created }, { status: 201 });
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
      { error: "Parameter id event wajib disertakan." },
      { status: 400 }
    );
  }

  try {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from("ticket_events")
      .delete()
      .eq("id", id);

    if (error) {
      return NextResponse.json(
        { error: `Gagal menghapus event: ${error.message}` },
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
