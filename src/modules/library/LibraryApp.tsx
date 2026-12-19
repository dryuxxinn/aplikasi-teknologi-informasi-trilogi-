"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { BackToPortal } from "@/components/shared/BackToPortal";
import { LibraryLogo } from "@/components/shared/BrandLogos";

interface LibBook {
  id: string;
  isbn: string;
  title: string;
  author: string;
  year: number | null;
  available: number;
  total: number;
}

interface LibLoan {
  id: string;
  book_id: string;
  borrower_name: string;
  borrowed_at: string;
  returned_at: string | null;
  book?: {
    isbn: string;
    title: string;
    author: string;
  } | null;
}

interface LibMetrics {
  totalTitles: number;
  totalCopies: number;
  availableCopies: number;
  activeLoans: number;
}

type ViewMode = "catalog" | "staff";

const EMPTY_METRICS: LibMetrics = {
  totalTitles: 0,
  totalCopies: 0,
  availableCopies: 0,
  activeLoans: 0,
};

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function getBookInitials(title: string): string {
  return title
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

export function LibraryApp() {
  const [mode, setMode] = useState<ViewMode>("catalog");
  const [books, setBooks] = useState<LibBook[]>([]);
  const [loans, setLoans] = useState<LibLoan[]>([]);
  const [metrics, setMetrics] = useState<LibMetrics>(EMPTY_METRICS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  // Catalog filters
  const [query, setQuery] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState<
    "all" | "available" | "borrowed"
  >("all");
  const [selectedBook, setSelectedBook] = useState<LibBook | null>(null);
  const [borrowerInput, setBorrowerInput] = useState("");
  const [borrowing, setBorrowing] = useState(false);
  const [borrowFeedback, setBorrowFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  // Staff Add Book form
  const [isbn, setIsbn] = useState("");
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [year, setYear] = useState("2024");
  const [total, setTotal] = useState("2");
  const [addingBook, setAddingBook] = useState(false);
  const [staffFeedback, setStaffFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);
  const [busyLoanId, setBusyLoanId] = useState<string | null>(null);
  const [busyBookId, setBusyBookId] = useState<string | null>(null);

  const fetchLibrary = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/library", { cache: "no-store" });
      const data = (await response.json()) as {
        books?: LibBook[];
        loans?: LibLoan[];
        metrics?: LibMetrics;
        error?: string;
      };
      if (!response.ok) {
        setError(data.error ?? "Gagal memuat data perpustakaan.");
        return;
      }
      setBooks(data.books ?? []);
      setLoans(data.loans ?? []);
      setMetrics(data.metrics ?? EMPTY_METRICS);
    } catch {
      setError("Tidak dapat menghubungi endpoint /api/library.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchLibrary();
  }, [fetchLibrary]);

  useEffect(() => {
    if (!selectedBook) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setSelectedBook(null);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedBook]);

  async function handleSeed() {
    setSeeding(true);
    setError(null);
    try {
      const response = await fetch("/api/library", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "seed" }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Gagal memuat koleksi contoh.");
        return;
      }
      await fetchLibrary();
    } catch {
      setError("Koneksi gagal saat memuat koleksi contoh.");
    } finally {
      setSeeding(false);
    }
  }

  async function handleBorrow(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedBook) return;
    setBorrowFeedback(null);

    if (!borrowerInput.trim()) {
      setBorrowFeedback({
        type: "error",
        text: "Nama peminjam wajib diisi.",
      });
      return;
    }

    setBorrowing(true);
    try {
      const response = await fetch("/api/library", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "borrow",
          book_id: selectedBook.id,
          borrower_name: borrowerInput.trim(),
        }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setBorrowFeedback({
          type: "error",
          text: data.error ?? "Gagal meminjam buku.",
        });
        return;
      }

      setBorrowerInput("");
      setBorrowFeedback({
        type: "success",
        text: "Peminjaman berhasil dicatat dan stok eksemplar diperbarui.",
      });
      setSelectedBook((prev) =>
        prev ? { ...prev, available: Math.max(0, prev.available - 1) } : null
      );
      await fetchLibrary();
    } catch {
      setBorrowFeedback({
        type: "error",
        text: "Gagal menghubungi server peminjaman.",
      });
    } finally {
      setBorrowing(false);
    }
  }

  async function handleReturn(loanId: string) {
    setBusyLoanId(loanId);
    setStaffFeedback(null);
    try {
      const response = await fetch("/api/library", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ loan_id: loanId }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setStaffFeedback({
          type: "error",
          text: data.error ?? "Gagal mencatat pengembalian.",
        });
        return;
      }
      setStaffFeedback({
        type: "success",
        text: "Buku telah dikembalikan dan jumlah eksemplar tersedia bertambah.",
      });
      await fetchLibrary();
    } catch {
      setStaffFeedback({
        type: "error",
        text: "Koneksi gagal saat mencatat pengembalian.",
      });
    } finally {
      setBusyLoanId(null);
    }
  }

  async function handleAddBook(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStaffFeedback(null);

    if (!isbn.trim() || !title.trim() || !author.trim()) {
      setStaffFeedback({
        type: "error",
        text: "ISBN, judul, dan penulis wajib diisi.",
      });
      return;
    }

    setAddingBook(true);
    try {
      const response = await fetch("/api/library", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isbn: isbn.trim(),
          title: title.trim(),
          author: author.trim(),
          year: year ? Number(year) : null,
          total: Number(total),
        }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setStaffFeedback({
          type: "error",
          text: data.error ?? "Gagal menambah buku.",
        });
        return;
      }

      setIsbn("");
      setTitle("");
      setAuthor("");
      setYear("2024");
      setTotal("2");
      setStaffFeedback({
        type: "success",
        text: "Buku baru berhasil ditambahkan ke katalog Supabase.",
      });
      await fetchLibrary();
    } catch {
      setStaffFeedback({
        type: "error",
        text: "Gagal menghubungi server saat menambah buku.",
      });
    } finally {
      setAddingBook(false);
    }
  }

  async function handleDeleteBook(bookId: string) {
    setBusyBookId(bookId);
    try {
      const response = await fetch(
        `/api/library?id=${encodeURIComponent(bookId)}`,
        { method: "DELETE" }
      );
      if (response.ok) {
        await fetchLibrary();
      }
    } finally {
      setBusyBookId(null);
    }
  }

  const filteredBooks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return books.filter((book) => {
      if (availabilityFilter === "available" && book.available === 0) {
        return false;
      }
      if (availabilityFilter === "borrowed" && book.available > 0) {
        return false;
      }
      if (!q) return true;
      return (
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        book.isbn.toLowerCase().includes(q)
      );
    });
  }, [books, query, availabilityFilter]);

  return (
    <div className="min-h-screen bg-[#f7f6f1] text-[#202a28]">
      <BackToPortal moduleName="Library Management" moduleNumber="04" tone="light" />

      {/* Contemporary Library Header (Forest Green #173B35) */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#173b35] text-[#f7f6f1]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <LibraryLogo className="h-9 w-9 shrink-0" />
            <div>
              <p className="text-base font-bold tracking-tight text-white">
                Trilogi Digital Library
              </p>
              <p className="text-xs text-[#c5dad0]">
                Modul 04 · Katalog &amp; Sirkulasi Buku
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <nav
              aria-label="Mode tampilan perpustakaan"
              className="inline-flex rounded-xl border border-white/15 bg-white/10 p-1"
            >
              <button
                type="button"
                aria-current={mode === "catalog" ? "page" : undefined}
                onClick={() => setMode("catalog")}
                className={`min-h-10 rounded-[8px] px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                  mode === "catalog"
                    ? "bg-[#f7f6f1] text-[#173b35]"
                    : "text-[#dce9e2] hover:text-white"
                }`}
              >
                Katalog Anggota
              </button>
              <button
                type="button"
                aria-current={mode === "staff" ? "page" : undefined}
                onClick={() => setMode("staff")}
                className={`min-h-10 rounded-[8px] px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                  mode === "staff"
                    ? "bg-[#f7f6f1] text-[#173b35]"
                    : "text-[#dce9e2] hover:text-white"
                }`}
              >
                Sirkulasi Petugas
              </button>
            </nav>

            <button
              type="button"
              onClick={() => void fetchLibrary()}
              disabled={loading}
              aria-label="Muat ulang data perpustakaan"
              className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-white/15 bg-white/10 text-[#dce9e2] hover:bg-white/20 hover:text-white disabled:opacity-50"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-[#fecaca] bg-[#fef2f2] p-4 text-sm text-[#c24141]"
          >
            {error}
          </div>
        )}

        {/* MEMBER CATALOG MODE */}
        {mode === "catalog" && (
          <>
            <section className="space-y-6 rounded-2xl border border-[#e5e9e4] bg-white p-6 sm:p-8">
              <div className="max-w-2xl space-y-2">
                <p className="font-mono text-xs font-medium text-[#24564b]">
                  DIGITAL BOOK CATALOG
                </p>
                <h1 className="text-3xl font-bold tracking-tight text-[#173b35] sm:text-4xl">
                  Temukan dan pinjam buku referensi pemrograman &amp; teknologi.
                </h1>
                <p className="text-sm leading-relaxed text-[#71807a] sm:text-base">
                  Cari berdasarkan judul, penulis, atau nomor ISBN. Ketersediaan eksemplar diperbarui langsung dari Supabase.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <label htmlFor="lib-search" className="sr-only">
                    Cari judul buku, penulis, atau ISBN
                  </label>
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71807a]"
                    aria-hidden="true"
                  />
                  <input
                    id="lib-search"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Cari Clean Code, Martin Kleppmann, atau ISBN..."
                    className="min-h-12 w-full rounded-[10px] border border-[#e5e9e4] bg-[#f7f6f1] py-2.5 pl-10 pr-4 text-sm text-[#202a28] placeholder:text-[#71807a]"
                  />
                </div>

                <div className="flex gap-1.5">
                  {(
                    [
                      { id: "all", label: "Semua" },
                      { id: "available", label: "Tersedia" },
                      { id: "borrowed", label: "Dipinjam" },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      aria-pressed={availabilityFilter === f.id}
                      onClick={() => setAvailabilityFilter(f.id)}
                      className={`min-h-12 rounded-[10px] px-4 text-xs font-medium transition-colors sm:text-sm ${
                        availabilityFilter === f.id
                          ? "bg-[#173b35] text-white"
                          : "border border-[#e5e9e4] bg-white text-[#71807a] hover:bg-[#dce9e2]/40 hover:text-[#173b35]"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {loading ? (
              <div className="rounded-2xl border border-[#e5e9e4] bg-white p-12 text-center text-sm text-[#71807a]">
                Memuat koleksi buku dari Supabase...
              </div>
            ) : books.length === 0 ? (
              <div className="space-y-4 rounded-2xl border border-dashed border-[#e5e9e4] bg-white p-10 text-center">
                <p className="text-base font-semibold text-[#202a28]">
                  Katalog buku di Supabase masih kosong.
                </p>
                <p className="mx-auto max-w-md text-sm text-[#71807a]">
                  Muat 6 buku referensi informatika ke tabel{" "}
                  <code className="font-mono text-xs text-[#202a28]">
                    lib_books
                  </code>{" "}
                  atau tambah manual melalui mode Sirkulasi Petugas.
                </p>
                <button
                  type="button"
                  disabled={seeding}
                  onClick={() => void handleSeed()}
                  className="inline-flex min-h-11 items-center rounded-[10px] bg-[#173b35] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#24564b] disabled:opacity-50"
                >
                  {seeding
                    ? "Mengisi Koleksi Buku..."
                    : "Muat 14 Buku Contoh ke Supabase"}
                </button>
              </div>
            ) : filteredBooks.length === 0 ? (
              <div className="rounded-2xl border border-[#e5e9e4] bg-white p-10 text-center">
                <p className="text-sm font-medium text-[#202a28]">
                  Tidak ada buku yang cocok dengan pencarian Anda.
                </p>
              </div>
            ) : (
              <section aria-label="Daftar katalog buku">
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {filteredBooks.map((book) => {
                    const isAvailable = book.available > 0;
                    return (
                      <article
                        key={book.id}
                        className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#e5e9e4] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#24564b]/40 hover:shadow-[0_12px_28px_-16px_rgba(23,59,53,0.18)]"
                      >
                        <div>
                          {/* Consistent 4:3 typographic cover placeholder per 04-library/DESIGN.md §5.C */}
                          <div className="flex aspect-[4/3] flex-col justify-between border-b border-[#e5e9e4] bg-[#dce9e2]/55 p-5">
                            <div className="flex items-center justify-between">
                              <span className="font-mono text-[11px] font-medium text-[#24564b]">
                                {book.year ?? "Referensi"}
                              </span>
                              <span
                                className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                                  isAvailable
                                    ? "bg-[#dcfce7] text-[#23845b]"
                                    : "bg-[#fef3c7] text-[#b7791f]"
                                }`}
                              >
                                {isAvailable
                                  ? `Tersedia ${book.available}/${book.total}`
                                  : "Dipinjam"}
                              </span>
                            </div>
                            <div className="flex items-end justify-between">
                              <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#173b35] font-mono text-sm font-bold text-[#f7f6f1]">
                                {getBookInitials(book.title)}
                              </span>
                              <span className="font-mono text-[10px] text-[#71807a]">
                                ISBN {book.isbn}
                              </span>
                            </div>
                          </div>

                          <div className="space-y-1.5 p-5">
                            <h2 className="line-clamp-2 text-base font-semibold leading-snug text-[#202a28]">
                              {book.title}
                            </h2>
                            <p className="text-xs text-[#71807a]">
                              {book.author}
                            </p>
                          </div>
                        </div>

                        <div className="border-t border-[#f1f3ef] p-5 pt-4">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedBook(book);
                              setBorrowFeedback(null);
                            }}
                            className={`inline-flex min-h-11 w-full items-center justify-center rounded-[10px] px-4 py-2 text-xs font-medium transition-colors ${
                              isAvailable
                                ? "bg-[#173b35] text-white hover:bg-[#24564b]"
                                : "border border-[#e5e9e4] bg-[#f7f6f1] text-[#71807a] hover:text-[#202a28]"
                            }`}
                          >
                            {isAvailable
                              ? "Lihat Detail & Pinjam"
                              : "Lihat Detail"}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            )}
          </>
        )}

        {/* STAFF CIRCULATION & COLLECTION MODE */}
        {mode === "staff" && (
          <div className="space-y-8">
            {/* 4 Real Circulation Metrics */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-[#e5e9e4] bg-white p-5">
                <p className="text-xs font-medium text-[#71807a]">Total Judul</p>
                <p className="mt-2 font-mono text-2xl font-bold text-[#173b35]">
                  {metrics.totalTitles}
                </p>
              </div>
              <div className="rounded-xl border border-[#e5e9e4] bg-white p-5">
                <p className="text-xs font-medium text-[#71807a]">
                  Total Eksemplar
                </p>
                <p className="mt-2 font-mono text-2xl font-bold text-[#173b35]">
                  {metrics.totalCopies}
                </p>
              </div>
              <div className="rounded-xl border border-[#e5e9e4] bg-white p-5">
                <p className="text-xs font-medium text-[#71807a]">
                  Eksemplar Tersedia
                </p>
                <p className="mt-2 font-mono text-2xl font-bold text-[#23845b]">
                  {metrics.availableCopies}
                </p>
              </div>
              <div className="rounded-xl border border-[#e5e9e4] bg-white p-5">
                <p className="text-xs font-medium text-[#71807a]">
                  Sedang Dipinjam
                </p>
                <p className="mt-2 font-mono text-2xl font-bold text-[#b7791f]">
                  {metrics.activeLoans}
                </p>
              </div>
            </div>

            {staffFeedback && (
              <p
                role={staffFeedback.type === "error" ? "alert" : "status"}
                className={`rounded-xl px-4 py-3 text-sm ${
                  staffFeedback.type === "error"
                    ? "border border-[#fecaca] bg-[#fef2f2] text-[#c24141]"
                    : "border border-[#bbf7d0] bg-[#dcfce7] text-[#23845b]"
                }`}
              >
                {staffFeedback.text}
              </p>
            )}

            <div className="grid gap-8 lg:grid-cols-12">
              {/* Add Book Form */}
              <form
                onSubmit={handleAddBook}
                noValidate
                className="space-y-4 rounded-2xl border border-[#e5e9e4] bg-white p-6 lg:col-span-4"
              >
                <div>
                  <h2 className="text-base font-bold text-[#173b35]">
                    Tambah Koleksi Buku
                  </h2>
                  <p className="text-xs text-[#71807a]">
                    Simpan judul baru ke tabel{" "}
                    <code className="font-mono text-[#202a28]">lib_books</code>.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="book-isbn"
                    className="block text-xs font-medium text-[#202a28]"
                  >
                    ISBN
                  </label>
                  <input
                    id="book-isbn"
                    type="text"
                    required
                    value={isbn}
                    onChange={(e) => setIsbn(e.target.value)}
                    placeholder="978-602-000-000-0"
                    className="min-h-11 w-full rounded-[10px] border border-[#e5e9e4] bg-[#f7f6f1] px-3 py-2 font-mono text-sm text-[#202a28]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="book-title"
                    className="block text-xs font-medium text-[#202a28]"
                  >
                    Judul Buku
                  </label>
                  <input
                    id="book-title"
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Judul lengkap buku"
                    className="min-h-11 w-full rounded-[10px] border border-[#e5e9e4] bg-[#f7f6f1] px-3 py-2 text-sm text-[#202a28]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="book-author"
                    className="block text-xs font-medium text-[#202a28]"
                  >
                    Penulis
                  </label>
                  <input
                    id="book-author"
                    type="text"
                    required
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="Nama penulis"
                    className="min-h-11 w-full rounded-[10px] border border-[#e5e9e4] bg-[#f7f6f1] px-3 py-2 text-sm text-[#202a28]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="book-year"
                      className="block text-xs font-medium text-[#202a28]"
                    >
                      Tahun Terbit
                    </label>
                    <input
                      id="book-year"
                      type="number"
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      className="min-h-11 w-full rounded-[10px] border border-[#e5e9e4] bg-[#f7f6f1] px-3 py-2 font-mono text-sm text-[#202a28]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="book-total"
                      className="block text-xs font-medium text-[#202a28]"
                    >
                      Eksemplar
                    </label>
                    <input
                      id="book-total"
                      type="number"
                      min={1}
                      value={total}
                      onChange={(e) => setTotal(e.target.value)}
                      className="min-h-11 w-full rounded-[10px] border border-[#e5e9e4] bg-[#f7f6f1] px-3 py-2 font-mono text-sm text-[#202a28]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={addingBook}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-[#173b35] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#24564b] disabled:opacity-50"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>{addingBook ? "Menyimpan..." : "Simpan Buku"}</span>
                </button>
              </form>

              {/* Circulation Table (Borrowings & Returns) */}
              <div className="space-y-4 rounded-2xl border border-[#e5e9e4] bg-white p-6 lg:col-span-8">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e5e9e4] pb-4">
                  <div>
                    <h2 className="text-base font-bold text-[#173b35]">
                      Riwayat Sirkulasi &amp; Pengembalian
                    </h2>
                    <p className="text-xs text-[#71807a]">
                      Klik &ldquo;Kembalikan&rdquo; untuk menutup peminjaman aktif di tabel{" "}
                      <code className="font-mono text-[#202a28]">lib_loans</code>.
                    </p>
                  </div>
                  {books.length < 14 && (
                    <button
                      type="button"
                      disabled={seeding}
                      onClick={() => void handleSeed()}
                      className="min-h-10 rounded-[10px] bg-[#dce9e2] px-3.5 py-1.5 text-xs font-medium text-[#173b35] hover:bg-[#c5dad0] disabled:opacity-50"
                    >
                      {seeding ? "Mengisi..." : "Muat 14 Buku Contoh"}
                    </button>
                  )}
                </div>

                {loans.length === 0 ? (
                  <p className="py-10 text-center text-sm text-[#71807a]">
                    Belum ada transaksi peminjaman. Pinjam buku melalui tab Katalog Anggota untuk melihat sirkulasi di sini.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-[#e5e9e4] text-xs font-medium text-[#71807a]">
                          <th className="py-2.5 pr-4">Peminjam</th>
                          <th className="py-2.5 pr-4">Buku</th>
                          <th className="py-2.5 pr-4">Pinjam</th>
                          <th className="py-2.5 pr-4">Status</th>
                          <th className="py-2.5 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#f1f3ef]">
                        {loans.map((loan) => {
                          const returned = Boolean(loan.returned_at);
                          return (
                            <tr key={loan.id}>
                              <td className="py-3 pr-4 font-medium text-[#202a28]">
                                {loan.borrower_name}
                              </td>
                              <td className="py-3 pr-4">
                                <p className="font-medium text-[#202a28]">
                                  {loan.book?.title ?? "Buku"}
                                </p>
                                <p className="font-mono text-xs text-[#71807a]">
                                  {loan.book?.isbn ?? "-"}
                                </p>
                              </td>
                              <td className="py-3 pr-4 text-xs text-[#71807a]">
                                {formatDate(loan.borrowed_at)}
                              </td>
                              <td className="py-3 pr-4">
                                {returned ? (
                                  <span className="inline-flex items-center gap-1 rounded-md bg-[#dcfce7] px-2 py-0.5 text-xs font-medium text-[#23845b]">
                                    <CheckCircle2
                                      className="h-3 w-3"
                                      aria-hidden="true"
                                    />
                                    Kembali
                                  </span>
                                ) : (
                                  <span className="rounded-md bg-[#fef3c7] px-2 py-0.5 text-xs font-medium text-[#b7791f]">
                                    Dipinjam
                                  </span>
                                )}
                              </td>
                              <td className="py-3 text-right">
                                {!returned ? (
                                  <button
                                    type="button"
                                    disabled={busyLoanId === loan.id}
                                    onClick={() => void handleReturn(loan.id)}
                                    className="min-h-9 rounded-lg bg-[#173b35] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#24564b] disabled:opacity-50"
                                  >
                                    {busyLoanId === loan.id
                                      ? "Proses..."
                                      : "Kembalikan"}
                                  </button>
                                ) : (
                                  <span className="text-xs text-[#71807a]">
                                    {loan.returned_at
                                      ? formatDate(loan.returned_at)
                                      : "-"}
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                {books.length > 0 && (
                  <div className="border-t border-[#e5e9e4] pt-5">
                    <h3 className="mb-3 text-sm font-semibold text-[#173b35]">
                      Kelola Koleksi ({books.length} Judul)
                    </h3>
                    <div className="divide-y divide-[#f1f3ef] text-sm">
                      {books.map((book) => (
                        <div
                          key={book.id}
                          className="flex items-center justify-between gap-3 py-2.5"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-medium text-[#202a28]">
                              {book.title}
                            </p>
                            <p className="font-mono text-xs text-[#71807a]">
                              {book.isbn} · Tersedia {book.available}/{book.total}
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={busyBookId === book.id}
                            onClick={() => void handleDeleteBook(book.id)}
                            aria-label={`Hapus ${book.title}`}
                            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#c24141] hover:bg-[#fee2e2] disabled:opacity-40"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Book Detail & Borrow Modal */}
      {selectedBook && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="book-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#173b35]/50 p-4"
          onClick={() => setSelectedBook(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[#e5e9e4] bg-white p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#e5e9e4] pb-4">
              <div>
                <p className="font-mono text-xs text-[#71807a]">
                  ISBN {selectedBook.isbn}
                </p>
                <h2
                  id="book-modal-title"
                  className="mt-1 text-lg font-bold text-[#173b35]"
                >
                  {selectedBook.title}
                </h2>
                <p className="text-sm text-[#71807a]">
                  {selectedBook.author}
                  {selectedBook.year ? ` · ${selectedBook.year}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBook(null)}
                aria-label="Tutup detail buku"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#71807a] hover:bg-[#f7f6f1]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-[#f7f6f1] px-4 py-3 text-sm">
              <span className="text-[#71807a]">Ketersediaan Eksemplar</span>
              <span className="font-mono font-semibold text-[#173b35]">
                {selectedBook.available} dari {selectedBook.total} tersedia
              </span>
            </div>

            {selectedBook.available > 0 ? (
              <form onSubmit={handleBorrow} noValidate className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="borrower-name"
                    className="block text-xs font-medium text-[#202a28]"
                  >
                    Nama Anggota Peminjam
                  </label>
                  <input
                    id="borrower-name"
                    type="text"
                    required
                    value={borrowerInput}
                    onChange={(e) => setBorrowerInput(e.target.value)}
                    placeholder="Masukkan nama lengkap peminjam"
                    className="min-h-11 w-full rounded-[10px] border border-[#e5e9e4] bg-[#f7f6f1] px-3.5 py-2 text-sm text-[#202a28]"
                  />
                </div>

                {borrowFeedback && (
                  <p
                    role={borrowFeedback.type === "error" ? "alert" : "status"}
                    className={`rounded-lg px-3 py-2 text-xs ${
                      borrowFeedback.type === "error"
                        ? "bg-[#fef2f2] text-[#c24141]"
                        : "bg-[#dcfce7] text-[#23845b]"
                    }`}
                  >
                    {borrowFeedback.text}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={borrowing}
                  className="inline-flex min-h-12 w-full items-center justify-center rounded-[10px] bg-[#173b35] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#24564b] disabled:opacity-50"
                >
                  {borrowing ? "Mencatat Peminjaman..." : "Pinjam Buku Ini"}
                </button>
              </form>
            ) : (
              <p className="rounded-xl bg-[#fef3c7] px-4 py-3 text-sm text-[#b7791f]">
                Seluruh eksemplar sedang dipinjam. Kembalikan buku melalui mode Sirkulasi Petugas agar tersedia kembali.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
