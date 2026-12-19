"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Calendar,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { BackToPortal } from "@/components/shared/BackToPortal";
import { SinTixLogo } from "@/components/shared/BrandLogos";
import { BookingQrSvg } from "./components/BookingQrSvg";

interface TicketEvent {
  id: string;
  title: string;
  venue: string;
  event_date: string;
  price: number;
  quota: number;
}

interface TicketBooking {
  id: string;
  event_id: string;
  buyer_name: string;
  buyer_email: string;
  quantity: number;
  booking_code: string;
  created_at: string;
  event?: {
    title: string;
    venue: string;
    event_date: string;
    price: number;
  } | null;
}

type ActiveTab = "events" | "my-tickets" | "admin";

function formatRupiah(amount: number): string {
  if (amount === 0) return "Gratis";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatEventDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function getDateParts(iso: string): { day: string; month: string } {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return { day: "--", month: "---" };
  return {
    day: new Intl.DateTimeFormat("id-ID", { day: "2-digit" }).format(date),
    month: new Intl.DateTimeFormat("id-ID", { month: "short" })
      .format(date)
      .toUpperCase(),
  };
}

export function TiketApp() {
  const [tab, setTab] = useState<ActiveTab>("events");
  const [events, setEvents] = useState<TicketEvent[]>([]);
  const [bookings, setBookings] = useState<TicketBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  const [eventQuery, setEventQuery] = useState("");
  const [ticketSearch, setTicketSearch] = useState("");

  // Booking Modal
  const [bookingEvent, setBookingEvent] = useState<TicketEvent | null>(null);
  const [buyerName, setBuyerName] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [qty, setQty] = useState(1);
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [bookingFeedback, setBookingFeedback] = useState<{
    type: "error" | "success";
    text: string;
    code?: string;
  } | null>(null);

  // Admin Create Event Form
  const [evTitle, setEvTitle] = useState("");
  const [evVenue, setEvVenue] = useState("");
  const [evDate, setEvDate] = useState("2027-01-25T10:00");
  const [evPrice, setEvPrice] = useState("150000");
  const [evQuota, setEvQuota] = useState("100");
  const [creatingEvent, setCreatingEvent] = useState(false);
  const [adminFeedback, setAdminFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);
  const [busyEventId, setBusyEventId] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/tiket", { cache: "no-store" });
      const data = (await response.json()) as {
        events?: TicketEvent[];
        bookings?: TicketBooking[];
        error?: string;
      };
      if (!response.ok) {
        setError(data.error ?? "Gagal memuat data tiket.");
        return;
      }
      setEvents(data.events ?? []);
      setBookings(data.bookings ?? []);
    } catch {
      setError("Tidak dapat menghubungi endpoint /api/tiket.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (!bookingEvent) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setBookingEvent(null);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [bookingEvent]);

  async function handleSeed() {
    setSeeding(true);
    setError(null);
    try {
      const response = await fetch("/api/tiket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "seed" }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Gagal mengisi event contoh.");
        return;
      }
      await fetchData();
    } catch {
      setError("Gagal menghubungi server saat mengisi event contoh.");
    } finally {
      setSeeding(false);
    }
  }

  async function handleBookTicket(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!bookingEvent) return;
    setBookingFeedback(null);

    if (!buyerName.trim() || !buyerEmail.trim()) {
      setBookingFeedback({
        type: "error",
        text: "Nama pembeli dan email wajib diisi.",
      });
      return;
    }

    setBookingSubmitting(true);
    try {
      const response = await fetch("/api/tiket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "book",
          event_id: bookingEvent.id,
          buyer_name: buyerName.trim(),
          buyer_email: buyerEmail.trim(),
          quantity: qty,
        }),
      });
      const data = (await response.json()) as {
        booking?: { booking_code: string };
        error?: string;
      };
      if (!response.ok) {
        setBookingFeedback({
          type: "error",
          text: data.error ?? "Gagal memesan tiket.",
        });
        return;
      }

      setBuyerName("");
      setBuyerEmail("");
      setQty(1);
      setBookingFeedback({
        type: "success",
        text: `Pemesanan berhasil! Kode booking Anda: ${data.booking?.booking_code ?? "-"}`,
        code: data.booking?.booking_code,
      });
      await fetchData();
    } catch {
      setBookingFeedback({
        type: "error",
        text: "Koneksi gagal saat memproses booking.",
      });
    } finally {
      setBookingSubmitting(false);
    }
  }

  async function handleCreateEvent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAdminFeedback(null);

    if (!evTitle.trim() || !evVenue.trim() || !evDate) {
      setAdminFeedback({
        type: "error",
        text: "Judul event, venue, dan tanggal wajib diisi.",
      });
      return;
    }

    setCreatingEvent(true);
    try {
      const response = await fetch("/api/tiket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: evTitle.trim(),
          venue: evVenue.trim(),
          event_date: new Date(evDate).toISOString(),
          price: Number(evPrice),
          quota: Number(evQuota),
        }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setAdminFeedback({
          type: "error",
          text: data.error ?? "Gagal membuat event.",
        });
        return;
      }

      setEvTitle("");
      setEvVenue("");
      setAdminFeedback({
        type: "success",
        text: "Event baru berhasil dipublikasikan ke Supabase.",
      });
      await fetchData();
    } catch {
      setAdminFeedback({
        type: "error",
        text: "Gagal menghubungi server saat menambah event.",
      });
    } finally {
      setCreatingEvent(false);
    }
  }

  async function handleDeleteEvent(eventId: string) {
    setBusyEventId(eventId);
    try {
      const response = await fetch(
        `/api/tiket?id=${encodeURIComponent(eventId)}`,
        { method: "DELETE" }
      );
      if (response.ok) {
        await fetchData();
      }
    } finally {
      setBusyEventId(null);
    }
  }

  const featuredEvent = events[0] ?? null;

  const filteredEvents = useMemo(() => {
    const q = eventQuery.trim().toLowerCase();
    if (!q) return events;
    return events.filter(
      (ev) =>
        ev.title.toLowerCase().includes(q) || ev.venue.toLowerCase().includes(q)
    );
  }, [events, eventQuery]);

  const filteredBookings = useMemo(() => {
    const q = ticketSearch.trim().toLowerCase();
    if (!q) return bookings;
    return bookings.filter(
      (b) =>
        b.booking_code.toLowerCase().includes(q) ||
        b.buyer_name.toLowerCase().includes(q) ||
        (b.event?.title ?? "").toLowerCase().includes(q)
    );
  }, [bookings, ticketSearch]);

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#111827]">
      <BackToPortal moduleName="SIN Tix · Event & Tiket" moduleNumber="05" tone="dark" />

      {/* Event Navy Header (#17243A) */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#17243a] text-[#f8fafc]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <SinTixLogo className="h-9 w-9 shrink-0" />
            <div>
              <p className="text-base font-bold tracking-tight text-white">
                SIN Tix
              </p>
              <p className="text-xs text-[#94a3b8]">
                Modul 05 · Platform Event &amp; E-Ticket Digital
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <nav
              aria-label="Navigasi SIN Tix"
              className="inline-flex rounded-xl border border-white/15 bg-white/5 p-1"
            >
              {(
                [
                  { id: "events", label: "Jelajah Event" },
                  { id: "my-tickets", label: `Tiket Saya (${bookings.length})` },
                  { id: "admin", label: "Kelola Event" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-current={tab === item.id ? "page" : undefined}
                  onClick={() => setTab(item.id)}
                  className={`min-h-10 rounded-[8px] px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                    tab === item.id
                      ? "bg-[#3b82f6] text-white"
                      : "text-[#cbd5e1] hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <button
              type="button"
              onClick={() => void fetchData()}
              disabled={loading}
              aria-label="Muat ulang data event"
              className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-white/15 bg-white/5 text-[#cbd5e1] hover:bg-white/10 hover:text-white disabled:opacity-50"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-[#fecaca] bg-[#fef2f2] p-4 text-sm text-[#dc5555]"
          >
            {error}
          </div>
        )}

        {/* EVENTS DISCOVERY TAB */}
        {tab === "events" && (
          <>
            {featuredEvent && (
              <section
                aria-labelledby="featured-event-heading"
                className="overflow-hidden rounded-2xl bg-[#17243a] text-white"
              >
                <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-12 lg:items-center">
                  <div className="space-y-5 lg:col-span-8">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="rounded-md bg-[#7656d6] px-2.5 py-1 font-mono text-[11px] font-semibold text-white">
                        FEATURED EVENT
                      </span>
                      <span className="font-mono text-xs text-[#93c5fd]">
                        {featuredEvent.quota > 0
                          ? `Sisa Kuota: ${featuredEvent.quota} kursi`
                          : "Sold Out"}
                      </span>
                    </div>

                    <h1
                      id="featured-event-heading"
                      className="text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl"
                    >
                      {featuredEvent.title}
                    </h1>

                    <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#cbd5e1]">
                      <span className="inline-flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-[#93c5fd]" aria-hidden="true" />
                        {formatEventDate(featuredEvent.event_date)}
                      </span>
                      <span className="inline-flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-[#93c5fd]" aria-hidden="true" />
                        {featuredEvent.venue}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between gap-4 rounded-xl border border-white/15 bg-white/5 p-6 lg:col-span-4">
                    <div>
                      <p className="text-xs text-[#94a3b8]">Harga Tiket</p>
                      <p className="mt-1 text-3xl font-bold text-white">
                        {formatRupiah(featuredEvent.price)}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={featuredEvent.quota <= 0}
                      onClick={() => {
                        setBookingEvent(featuredEvent);
                        setBookingFeedback(null);
                        setQty(1);
                      }}
                      className="inline-flex min-h-12 w-full items-center justify-center rounded-[10px] bg-[#3b82f6] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#2563eb] disabled:opacity-45"
                    >
                      {featuredEvent.quota > 0 ? "Pilih & Pesan Tiket" : "Tiket Habis"}
                    </button>
                  </div>
                </div>
              </section>
            )}

            {/* Search Bar */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-[#111827]">
                  Daftar Acara Mendatang
                </h2>
                <p className="text-sm text-[#64748b]">
                  Pilih acara, tentukan jumlah tiket, dan dapatkan e-ticket dengan kode booking unik.
                </p>
              </div>
              <div className="relative w-full sm:w-80">
                <label htmlFor="event-search" className="sr-only">
                  Cari nama event atau lokasi
                </label>
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748b]"
                  aria-hidden="true"
                />
                <input
                  id="event-search"
                  type="search"
                  value={eventQuery}
                  onChange={(e) => setEventQuery(e.target.value)}
                  placeholder="Cari acara atau lokasi..."
                  className="min-h-11 w-full rounded-[10px] border border-[#e2e8f0] bg-white py-2 pl-10 pr-3.5 text-sm text-[#111827]"
                />
              </div>
            </div>

            {loading ? (
              <div className="rounded-2xl border border-[#e2e8f0] bg-white p-12 text-center text-sm text-[#64748b]">
                Memuat daftar event dari Supabase...
              </div>
            ) : events.length === 0 ? (
              <div className="space-y-4 rounded-2xl border border-dashed border-[#e2e8f0] bg-white p-10 text-center">
                <p className="text-base font-semibold text-[#111827]">
                  Belum ada event terdaftar di Supabase.
                </p>
                <p className="mx-auto max-w-md text-sm text-[#64748b]">
                  Muat 4 event contoh ke tabel{" "}
                  <code className="font-mono text-xs text-[#111827]">
                    ticket_events
                  </code>{" "}
                  atau buat acara baru lewat tab Kelola Event.
                </p>
                <button
                  type="button"
                  disabled={seeding}
                  onClick={() => void handleSeed()}
                  className="inline-flex min-h-11 items-center rounded-[10px] bg-[#3b82f6] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#2563eb] disabled:opacity-50"
                >
                  {seeding
                    ? "Mengisi Event Contoh..."
                    : "Muat 10 Event Contoh ke Supabase"}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredEvents.map((ev) => {
                  const datePart = getDateParts(ev.event_date);
                  const soldOut = ev.quota <= 0;
                  return (
                    <article
                      key={ev.id}
                      className="flex flex-col justify-between rounded-2xl border border-[#e2e8f0] bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#3b82f6]/40 hover:shadow-[0_12px_28px_-16px_rgba(23,36,58,0.16)]"
                    >
                      <div className="space-y-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex flex-col items-center justify-center rounded-xl bg-[#eef4ff] px-3.5 py-2 text-center">
                            <span className="font-mono text-lg font-bold leading-none text-[#17243a]">
                              {datePart.day}
                            </span>
                            <span className="mt-1 font-mono text-[10px] font-semibold text-[#3b82f6]">
                              {datePart.month}
                            </span>
                          </div>

                          <span
                            className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                              soldOut
                                ? "bg-[#fee2e2] text-[#dc5555]"
                                : "bg-[#f8fafc] text-[#64748b]"
                            }`}
                          >
                            {soldOut ? "Sold Out" : `Kuota ${ev.quota}`}
                          </span>
                        </div>

                        <div className="space-y-2">
                          <h3 className="text-lg font-bold leading-snug text-[#111827]">
                            {ev.title}
                          </h3>
                          <p className="flex items-start gap-2 text-xs text-[#64748b]">
                            <MapPin
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7656d6]"
                              aria-hidden="true"
                            />
                            <span>{ev.venue}</span>
                          </p>
                          <p className="flex items-center gap-2 text-xs text-[#64748b]">
                            <Calendar
                              className="h-3.5 w-3.5 shrink-0 text-[#3b82f6]"
                              aria-hidden="true"
                            />
                            <span>{formatEventDate(ev.event_date)}</span>
                          </p>
                        </div>
                      </div>

                      <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#f1f5f9] pt-4">
                        <div>
                          <p className="text-[11px] text-[#64748b]">Mulai dari</p>
                          <p className="text-base font-bold text-[#111827]">
                            {formatRupiah(ev.price)}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={soldOut}
                          onClick={() => {
                            setBookingEvent(ev);
                            setBookingFeedback(null);
                            setQty(1);
                          }}
                          className="min-h-11 rounded-[10px] bg-[#3b82f6] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2563eb] disabled:opacity-45"
                        >
                          {soldOut ? "Habis" : "Pesan Tiket"}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* MY TICKETS (DIGITAL TICKET PASSES WITH UNIQUE QR) */}
        {tab === "my-tickets" && (
          <section aria-labelledby="my-tickets-heading" className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1
                  id="my-tickets-heading"
                  className="text-2xl font-bold text-[#111827]"
                >
                  E-Ticket Digital Saya
                </h1>
                <p className="text-sm text-[#64748b]">
                  Setiap tiket memiliki kode booking unik dan matriks verifikasi yang diturunkan langsung dari <code className="font-mono text-xs text-[#111827]">booking_code</code>.
                </p>
              </div>
              <div className="relative w-full sm:w-72">
                <label htmlFor="ticket-search" className="sr-only">
                  Cari kode booking atau nama
                </label>
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748b]"
                  aria-hidden="true"
                />
                <input
                  id="ticket-search"
                  type="search"
                  value={ticketSearch}
                  onChange={(e) => setTicketSearch(e.target.value)}
                  placeholder="Cari TKT-... atau nama pembeli"
                  className="min-h-11 w-full rounded-[10px] border border-[#e2e8f0] bg-white py-2 pl-10 pr-3 text-sm text-[#111827]"
                />
              </div>
            </div>

            {filteredBookings.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#e2e8f0] bg-white p-10 text-center">
                <p className="text-sm font-medium text-[#111827]">
                  Belum ada e-ticket yang tersimpan.
                </p>
                <p className="mt-1 text-xs text-[#64748b]">
                  Pesan tiket pada tab Jelajah Event untuk menerbitkan e-ticket digital Anda.
                </p>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
                {filteredBookings.map((booking) => (
                  <article
                    key={booking.id}
                    className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white sm:flex-row"
                  >
                    <div className="flex-1 space-y-3 p-6">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-[#eef4ff] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#3b82f6]">
                          {booking.booking_code}
                        </span>
                        <span className="rounded-md bg-[#dcfce7] px-2 py-0.5 text-xs font-medium text-[#15803d]">
                          Confirmed
                        </span>
                      </div>

                      <h2 className="text-lg font-bold text-[#111827]">
                        {booking.event?.title ?? "Event"}
                      </h2>

                      <dl className="space-y-1 text-xs text-[#64748b]">
                        <div>
                          <dt className="inline font-medium text-[#111827]">
                            Pemegang Tiket:{" "}
                          </dt>
                          <dd className="inline">
                            {booking.buyer_name} ({booking.buyer_email})
                          </dd>
                        </div>
                        <div>
                          <dt className="inline font-medium text-[#111827]">
                            Jumlah:{" "}
                          </dt>
                          <dd className="inline font-mono">
                            {booking.quantity} tiket
                          </dd>
                        </div>
                        {booking.event?.venue && (
                          <div>
                            <dt className="inline font-medium text-[#111827]">
                              Lokasi:{" "}
                            </dt>
                            <dd className="inline">{booking.event.venue}</dd>
                          </div>
                        )}
                        {booking.event?.event_date && (
                          <div>
                            <dt className="inline font-medium text-[#111827]">
                              Jadwal:{" "}
                            </dt>
                            <dd className="inline">
                              {formatEventDate(booking.event.event_date)}
                            </dd>
                          </div>
                        )}
                      </dl>
                    </div>

                    {/* Perforated QR Stub */}
                    <div className="flex flex-col items-center justify-center gap-2 border-t border-dashed border-[#cbd5e1] bg-[#f8fafc] p-5 sm:w-40 sm:border-l sm:border-t-0">
                      <BookingQrSvg bookingCode={booking.booking_code} />
                      <span className="font-mono text-[11px] font-semibold text-[#17243a]">
                        {booking.booking_code}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ADMIN EVENT MANAGEMENT TAB */}
        {tab === "admin" && (
          <div className="grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleCreateEvent}
              noValidate
              className="space-y-4 rounded-2xl border border-[#e2e8f0] bg-white p-6 lg:col-span-5"
            >
              <div>
                <h1 className="text-lg font-bold text-[#111827]">
                  Buat Event Baru
                </h1>
                <p className="text-xs text-[#64748b]">
                  Data disimpan ke tabel{" "}
                  <code className="font-mono text-[#111827]">ticket_events</code>.
                </p>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="ev-title"
                  className="block text-xs font-medium text-[#111827]"
                >
                  Judul Event
                </label>
                <input
                  id="ev-title"
                  type="text"
                  required
                  value={evTitle}
                  onChange={(e) => setEvTitle(e.target.value)}
                  placeholder="Contoh: Seminar AI & Cloud 2027"
                  className="min-h-11 w-full rounded-[10px] border border-[#e2e8f0] bg-[#f8fafc] px-3.5 py-2 text-sm text-[#111827]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="ev-venue"
                  className="block text-xs font-medium text-[#111827]"
                >
                  Lokasi / Venue
                </label>
                <input
                  id="ev-venue"
                  type="text"
                  required
                  value={evVenue}
                  onChange={(e) => setEvVenue(e.target.value)}
                  placeholder="Nama gedung atau kota"
                  className="min-h-11 w-full rounded-[10px] border border-[#e2e8f0] bg-[#f8fafc] px-3.5 py-2 text-sm text-[#111827]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="ev-date"
                  className="block text-xs font-medium text-[#111827]"
                >
                  Tanggal &amp; Jam
                </label>
                <input
                  id="ev-date"
                  type="datetime-local"
                  required
                  value={evDate}
                  onChange={(e) => setEvDate(e.target.value)}
                  className="min-h-11 w-full rounded-[10px] border border-[#e2e8f0] bg-[#f8fafc] px-3.5 py-2 text-sm text-[#111827]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="ev-price"
                    className="block text-xs font-medium text-[#111827]"
                  >
                    Harga Tiket (Rp)
                  </label>
                  <input
                    id="ev-price"
                    type="number"
                    min={0}
                    required
                    value={evPrice}
                    onChange={(e) => setEvPrice(e.target.value)}
                    className="min-h-11 w-full rounded-[10px] border border-[#e2e8f0] bg-[#f8fafc] px-3.5 py-2 font-mono text-sm text-[#111827]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="ev-quota"
                    className="block text-xs font-medium text-[#111827]"
                  >
                    Kuota Kursi
                  </label>
                  <input
                    id="ev-quota"
                    type="number"
                    min={1}
                    required
                    value={evQuota}
                    onChange={(e) => setEvQuota(e.target.value)}
                    className="min-h-11 w-full rounded-[10px] border border-[#e2e8f0] bg-[#f8fafc] px-3.5 py-2 font-mono text-sm text-[#111827]"
                  />
                </div>
              </div>

              {adminFeedback && (
                <p
                  role={adminFeedback.type === "error" ? "alert" : "status"}
                  className={`rounded-lg px-3 py-2 text-xs ${
                    adminFeedback.type === "error"
                      ? "bg-[#fef2f2] text-[#dc5555]"
                      : "bg-[#dcfce7] text-[#15803d]"
                  }`}
                >
                  {adminFeedback.text}
                </p>
              )}

              <button
                type="submit"
                disabled={creatingEvent}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[10px] bg-[#3b82f6] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#2563eb] disabled:opacity-50"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{creatingEvent ? "Menyimpan..." : "Publikasikan Event"}</span>
              </button>
            </form>

            <div className="space-y-4 rounded-2xl border border-[#e2e8f0] bg-white p-6 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2e8f0] pb-4">
                <div>
                  <h2 className="text-base font-bold text-[#111827]">
                    Daftar Event Aktif ({events.length})
                  </h2>
                  <p className="text-xs text-[#64748b]">
                    Pantau sisa kuota atau hapus event.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={seeding}
                  onClick={() => void handleSeed()}
                  className="min-h-10 rounded-[10px] bg-[#eef4ff] px-3.5 py-1.5 text-xs font-medium text-[#3b82f6] hover:bg-[#dbeafe] disabled:opacity-50"
                >
                  {seeding ? "Mengisi..." : "Muat 10 Event Contoh"}
                </button>
              </div>

              {events.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#64748b]">
                  Belum ada event terdaftar.
                </p>
              ) : (
                <div className="divide-y divide-[#f1f5f9]">
                  {events.map((ev) => (
                    <div
                      key={ev.id}
                      className="flex items-center justify-between gap-4 py-3.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#111827]">
                          {ev.title}
                        </p>
                        <p className="text-xs text-[#64748b]">
                          {formatEventDate(ev.event_date)} ·{" "}
                          {formatRupiah(ev.price)} · Sisa kuota{" "}
                          <strong className="font-mono text-[#111827]">
                            {ev.quota}
                          </strong>
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={busyEventId === ev.id}
                        onClick={() => void handleDeleteEvent(ev.id)}
                        aria-label={`Hapus event ${ev.title}`}
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#dc5555] hover:bg-[#fee2e2] disabled:opacity-40"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Ticket Booking Modal */}
      {bookingEvent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#17243a]/55 p-4"
          onClick={() => setBookingEvent(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[#e2e8f0] bg-white p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#e2e8f0] pb-4">
              <div>
                <p className="font-mono text-xs text-[#3b82f6]">
                  BOOKING TIKET
                </p>
                <h2
                  id="booking-modal-title"
                  className="mt-1 text-lg font-bold text-[#111827]"
                >
                  {bookingEvent.title}
                </h2>
                <p className="text-xs text-[#64748b]">
                  {formatEventDate(bookingEvent.event_date)} · {bookingEvent.venue}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBookingEvent(null)}
                aria-label="Tutup modal pemesanan"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#64748b] hover:bg-[#f8fafc]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleBookTicket} noValidate className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="buyer-name"
                  className="block text-xs font-medium text-[#111827]"
                >
                  Nama Lengkap Pembeli
                </label>
                <input
                  id="buyer-name"
                  type="text"
                  required
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="Nama sesuai identitas"
                  className="min-h-11 w-full rounded-[10px] border border-[#e2e8f0] bg-[#f8fafc] px-3.5 py-2 text-sm text-[#111827]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="buyer-email"
                  className="block text-xs font-medium text-[#111827]"
                >
                  Alamat Email (Untuk E-Ticket)
                </label>
                <input
                  id="buyer-email"
                  type="email"
                  required
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  placeholder="email@example.com"
                  className="min-h-11 w-full rounded-[10px] border border-[#e2e8f0] bg-[#f8fafc] px-3.5 py-2 text-sm text-[#111827]"
                />
              </div>

              <div className="flex items-center justify-between rounded-xl bg-[#f8fafc] px-4 py-3">
                <div>
                  <label
                    htmlFor="ticket-qty"
                    className="block text-xs font-medium text-[#111827]"
                  >
                    Jumlah Tiket (maks. {Math.min(10, bookingEvent.quota)})
                  </label>
                  <p className="text-xs text-[#64748b]">
                    {formatRupiah(bookingEvent.price)} / tiket
                  </p>
                </div>
                <input
                  id="ticket-qty"
                  type="number"
                  min={1}
                  max={Math.min(10, bookingEvent.quota)}
                  value={qty}
                  onChange={(e) =>
                    setQty(
                      Math.max(
                        1,
                        Math.min(
                          Math.min(10, bookingEvent.quota),
                          Number(e.target.value) || 1
                        )
                      )
                    )
                  }
                  className="min-h-10 w-20 rounded-[10px] border border-[#e2e8f0] bg-white px-3 py-1.5 text-center font-mono text-sm font-semibold text-[#111827]"
                />
              </div>

              <div className="flex items-center justify-between border-t border-[#e2e8f0] pt-3 text-sm">
                <span className="font-medium text-[#64748b]">Total Biaya</span>
                <span className="text-lg font-bold text-[#111827]">
                  {formatRupiah(bookingEvent.price * qty)}
                </span>
              </div>

              {bookingFeedback && (
                <div
                  role={bookingFeedback.type === "error" ? "alert" : "status"}
                  className={`space-y-2 rounded-xl px-3.5 py-3 text-xs ${
                    bookingFeedback.type === "error"
                      ? "bg-[#fef2f2] text-[#dc5555]"
                      : "bg-[#dcfce7] text-[#15803d]"
                  }`}
                >
                  <p>{bookingFeedback.text}</p>
                  {bookingFeedback.code && (
                    <button
                      type="button"
                      onClick={() => {
                        setBookingEvent(null);
                        setTab("my-tickets");
                      }}
                      className="font-semibold underline underline-offset-2"
                    >
                      Buka E-Ticket Digital Saya
                    </button>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={bookingSubmitting}
                className="inline-flex min-h-12 w-full items-center justify-center rounded-[10px] bg-[#3b82f6] px-5 py-3 text-sm font-semibold text-white hover:bg-[#2563eb] disabled:opacity-50"
              >
                {bookingSubmitting
                  ? "Memproses Pemesanan..."
                  : "Konfirmasi Pemesanan Tiket"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
