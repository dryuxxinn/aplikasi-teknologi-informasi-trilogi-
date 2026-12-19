import { NextResponse } from "next/server";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import { checkRateLimit } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

const STARTER_BOOKS = [
  {
    isbn: "978-0132350884",
    title: "Clean Code: A Handbook of Agile Software Craftsmanship",
    author: "Robert C. Martin",
    year: 2008,
    available: 3,
    total: 3,
  },
  {
    isbn: "978-1491950357",
    title: "Designing Data-Intensive Applications",
    author: "Martin Kleppmann",
    year: 2017,
    available: 2,
    total: 2,
  },
  {
    isbn: "978-0135957059",
    title: "The Pragmatic Programmer (20th Anniversary Edition)",
    author: "David Thomas & Andrew Hunt",
    year: 2019,
    available: 4,
    total: 4,
  },
  {
    isbn: "978-0262046305",
    title: "Introduction to Algorithms (4th Edition)",
    author: "Thomas H. Cormen et al.",
    year: 2022,
    available: 2,
    total: 2,
  },
  {
    isbn: "978-1492078005",
    title: "System Design Interview: An Insider's Guide",
    author: "Alex Xu",
    year: 2020,
    available: 3,
    total: 3,
  },
  {
    isbn: "978-0134757599",
    title: "Refactoring: Improving the Design of Existing Code",
    author: "Martin Fowler",
    year: 2018,
    available: 1,
    total: 2,
  },
  {
    isbn: "978-0134494166",
    title: "Clean Architecture: A Craftsman's Guide to Software Structure",
    author: "Robert C. Martin",
    year: 2017,
    available: 3,
    total: 3,
  },
  {
    isbn: "978-0321125217",
    title: "Domain-Driven Design: Tackling Complexity in the Heart of Software",
    author: "Eric Evans",
    year: 2003,
    available: 2,
    total: 2,
  },
  {
    isbn: "978-1492082798",
    title: "Learning TypeScript: Enhance Your Web Development Skills",
    author: "Josh Goldberg",
    year: 2022,
    available: 5,
    total: 5,
  },
  {
    isbn: "978-1098118730",
    title: "Fluent React: Build Fast, Performant, and Intuitive Web Apps",
    author: "Tejas Kumar",
    year: 2024,
    available: 3,
    total: 3,
  },
  {
    isbn: "978-0134685991",
    title: "Effective Java (3rd Edition)",
    author: "Joshua Bloch",
    year: 2018,
    available: 2,
    total: 3,
  },
  {
    isbn: "978-1491962299",
    title: "Hands-On Machine Learning with Scikit-Learn & TensorFlow",
    author: "Aurelien Geron",
    year: 2022,
    available: 2,
    total: 2,
  },
  {
    isbn: "978-0465050659",
    title: "The Design of Everyday Things (Revised Edition)",
    author: "Don Norman",
    year: 2013,
    available: 4,
    total: 4,
  },
  {
    isbn: "978-0133594140",
    title: "Computer Networking: A Top-Down Approach",
    author: "James F. Kurose & Keith W. Ross",
    year: 2021,
    available: 0,
    total: 2,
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
    const [booksRes, loansRes] = await Promise.all([
      supabase
        .from("lib_books")
        .select("id, isbn, title, author, year, available, total")
        .order("title", { ascending: true }),
      supabase
        .from("lib_loans")
        .select(
          `
          id,
          book_id,
          borrower_name,
          borrowed_at,
          returned_at,
          book:lib_books (
            isbn,
            title,
            author
          )
        `
        )
        .order("borrowed_at", { ascending: false })
        .limit(50),
    ]);

    if (booksRes.error) {
      return NextResponse.json(
        { error: `Gagal memuat katalog buku: ${booksRes.error.message}` },
        { status: 500 }
      );
    }

    const books = booksRes.data ?? [];
    const loans = loansRes.data ?? [];

    const totalTitles = books.length;
    const totalCopies = books.reduce((sum, b) => sum + b.total, 0);
    const availableCopies = books.reduce((sum, b) => sum + b.available, 0);
    const activeLoans = loans.filter((l) => !l.returned_at).length;

    return NextResponse.json({
      books,
      loans,
      metrics: {
        totalTitles,
        totalCopies,
        availableCopies,
        activeLoans,
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Terjadi kesalahan server.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const limit = checkRateLimit(request, "library:post", 30, 60_000);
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
      isbn?: unknown;
      title?: unknown;
      author?: unknown;
      year?: unknown;
      total?: unknown;
      book_id?: unknown;
      borrower_name?: unknown;
    };

    const supabase = getSupabaseClient();

    if (body.action === "seed") {
      const { data, error } = await supabase
        .from("lib_books")
        .upsert(STARTER_BOOKS, { onConflict: "isbn" })
        .select("id, isbn, title, author, year, available, total");

      if (error) {
        return NextResponse.json(
          { error: `Gagal memuat koleksi contoh: ${error.message}` },
          { status: 500 }
        );
      }
      return NextResponse.json({ books: data ?? [] }, { status: 201 });
    }

    if (body.action === "borrow") {
      const bookId = typeof body.book_id === "string" ? body.book_id.trim() : "";
      const borrowerName =
        typeof body.borrower_name === "string" ? body.borrower_name.trim() : "";

      if (!bookId || !borrowerName) {
        return NextResponse.json(
          { error: "Buku dan nama peminjam wajib diisi." },
          { status: 400 }
        );
      }

      const { data: book, error: bookErr } = await supabase
        .from("lib_books")
        .select("id, title, available")
        .eq("id", bookId)
        .single();

      if (bookErr || !book) {
        return NextResponse.json(
          { error: "Buku tidak ditemukan." },
          { status: 404 }
        );
      }

      if (book.available <= 0) {
        return NextResponse.json(
          { error: `Seluruh eksemplar "${book.title}" sedang dipinjam.` },
          { status: 400 }
        );
      }

      const { data: loan, error: loanErr } = await supabase
        .from("lib_loans")
        .insert([{ book_id: bookId, borrower_name: borrowerName }])
        .select("id, book_id, borrower_name, borrowed_at, returned_at")
        .single();

      if (loanErr) {
        return NextResponse.json(
          { error: `Gagal mencatat peminjaman: ${loanErr.message}` },
          { status: 500 }
        );
      }

      const { error: decErr } = await supabase
        .from("lib_books")
        .update({ available: book.available - 1 })
        .eq("id", bookId);

      if (decErr) {
        return NextResponse.json(
          { error: `Gagal memperbarui ketersediaan buku: ${decErr.message}` },
          { status: 500 }
        );
      }

      return NextResponse.json({ loan }, { status: 201 });
    }

    // Default action: add book
    const isbn = typeof body.isbn === "string" ? body.isbn.trim() : "";
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const author = typeof body.author === "string" ? body.author.trim() : "";
    const year = body.year ? Math.floor(Number(body.year)) : null;
    const total = Math.floor(Number(body.total ?? 1));

    if (!isbn || !title || !author) {
      return NextResponse.json(
        { error: "ISBN, judul buku, dan nama penulis wajib diisi." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(total) || total < 1) {
      return NextResponse.json(
        { error: "Jumlah eksemplar minimal 1." },
        { status: 400 }
      );
    }

    const { data: created, error: createErr } = await supabase
      .from("lib_books")
      .insert([{ isbn, title, author, year, available: total, total }])
      .select("id, isbn, title, author, year, available, total")
      .single();

    if (createErr) {
      return NextResponse.json(
        {
          error: createErr.message.includes("duplicate")
            ? `ISBN "${isbn}" sudah terdaftar di katalog.`
            : `Gagal menambahkan buku: ${createErr.message}`,
        },
        { status: 400 }
      );
    }

    return NextResponse.json({ book: created }, { status: 201 });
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
    const body = (await request.json()) as { loan_id?: unknown };
    const loanId = typeof body.loan_id === "string" ? body.loan_id.trim() : "";

    if (!loanId) {
      return NextResponse.json(
        { error: "ID transaksi peminjaman wajib disertakan." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseClient();
    const { data: loan, error: loanErr } = await supabase
      .from("lib_loans")
      .select("id, book_id, returned_at")
      .eq("id", loanId)
      .single();

    if (loanErr || !loan) {
      return NextResponse.json(
        { error: "Data peminjaman tidak ditemukan." },
        { status: 404 }
      );
    }

    if (loan.returned_at) {
      return NextResponse.json(
        { error: "Buku pada transaksi ini sudah dikembalikan sebelumnya." },
        { status: 400 }
      );
    }

    const returnedAt = new Date().toISOString();
    const { error: updateLoanErr } = await supabase
      .from("lib_loans")
      .update({ returned_at: returnedAt })
      .eq("id", loanId);

    if (updateLoanErr) {
      return NextResponse.json(
        { error: `Gagal mencatat pengembalian: ${updateLoanErr.message}` },
        { status: 500 }
      );
    }

    const { data: book } = await supabase
      .from("lib_books")
      .select("id, available, total")
      .eq("id", loan.book_id)
      .single();

    if (book) {
      const { error: incErr } = await supabase
        .from("lib_books")
        .update({ available: Math.min(book.total, book.available + 1) })
        .eq("id", book.id);

      if (incErr) {
        return NextResponse.json(
          { error: `Gagal memperbarui stok eksemplar buku: ${incErr.message}` },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ loanId, returnedAt });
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
      { error: "Parameter id buku wajib disertakan." },
      { status: 400 }
    );
  }

  try {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from("lib_books").delete().eq("id", id);

    if (error) {
      return NextResponse.json(
        { error: `Gagal menghapus buku: ${error.message}` },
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
