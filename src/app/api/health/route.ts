import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function isPlaceholder(value: string): boolean {
  return value.includes("[") || value.includes("]");
}

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!url || !anonKey || isPlaceholder(url) || isPlaceholder(anonKey)) {
    return NextResponse.json(
      {
        status: "unconfigured",
        message:
          "Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY dengan nilai asli dari Supabase Dashboard di file .env.local, lalu restart server dev.",
      },
      { status: 503 }
    );
  }

  try {
    const endpoint = `${url.replace(/\/$/, "")}/rest/v1/`;
    const response = await fetch(endpoint, {
      headers: {
        apikey: anonKey,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json(
        {
          status: "error",
          message: `Supabase merespons HTTP ${response.status}. Periksa kembali Project URL dan API Key di .env.local.`,
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      status: "connected",
      message: "Koneksi ke Supabase REST API aktif.",
    });
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      {
        status: "error",
        message: "Gagal menghubungi server Supabase. Periksa Project URL dan koneksi internet.",
        detail,
      },
      { status: 500 }
    );
  }
}
