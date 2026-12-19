"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { RefreshCw, Trash2, X } from "lucide-react";

interface CompanyMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  created_at: string;
}

interface SelectedPackageDetail {
  name: string;
  price: string;
  code: string;
}

type ListState =
  | { kind: "loading" }
  | { kind: "ready"; items: CompanyMessage[] }
  | { kind: "error"; message: string };

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function ContactSection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [selectedPkg, setSelectedPkg] = useState<SelectedPackageDetail | null>(
    null
  );
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  const [listState, setListState] = useState<ListState>({ kind: "loading" });
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    function handlePackageSelect(event: Event) {
      const custom = event as CustomEvent<SelectedPackageDetail>;
      if (!custom.detail) return;
      setSelectedPkg(custom.detail);
      setMessage(
        `Halo tim SINGROUP, saya tertarik berkonsultasi untuk paket ${custom.detail.name} (${custom.detail.code} - ${custom.detail.price}). Mohon informasi jadwal diskusi lebih lanjut.`
      );
      setFormError(null);
      setFormSuccess(null);
    }

    window.addEventListener("singroup:select-package", handlePackageSelect);
    return () =>
      window.removeEventListener("singroup:select-package", handlePackageSelect);
  }, []);

  const fetchMessages = useCallback(async () => {
    setListState({ kind: "loading" });
    try {
      const response = await fetch("/api/company-profile", { cache: "no-store" });
      const data = (await response.json()) as {
        messages?: CompanyMessage[];
        error?: string;
      };

      if (!response.ok) {
        setListState({
          kind: "error",
          message: data.error ?? "Gagal memuat daftar pesan dari server.",
        });
        return;
      }

      setListState({ kind: "ready", items: data.messages ?? [] });
    } catch {
      setListState({
        kind: "error",
        message: "Tidak dapat menghubungi endpoint /api/company-profile.",
      });
    }
  }, []);

  useEffect(() => {
    void fetchMessages();
  }, [fetchMessages]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setFormError("Nama, email, dan pesan wajib diisi.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/company-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          message: trimmedMessage,
        }),
      });

      const data = (await response.json()) as {
        message?: CompanyMessage;
        error?: string;
      };

      if (!response.ok) {
        setFormError(data.error ?? "Gagal mengirim pesan.");
        return;
      }

      setName("");
      setEmail("");
      setMessage("");
      setSelectedPkg(null);
      setFormSuccess(
        "Pesan berhasil dikirim ke SINGROUP dan tersimpan di tabel company_messages Supabase."
      );

      if (data.message) {
        setListState((prev) =>
          prev.kind === "ready"
            ? { kind: "ready", items: [data.message!, ...prev.items] }
            : prev
        );
      } else {
        void fetchMessages();
      }
    } catch {
      setFormError("Koneksi gagal saat mengirim pesan. Coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      const response = await fetch(
        `/api/company-profile?id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        setFormError(data.error ?? "Gagal menghapus pesan.");
        return;
      }
      setListState((prev) =>
        prev.kind === "ready"
          ? { kind: "ready", items: prev.items.filter((item) => item.id !== id) }
          : prev
      );
    } catch {
      setFormError("Gagal menghubungi server saat menghapus pesan.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section
      id="kontak"
      aria-labelledby="kontak-heading"
      className="bg-[#f8faf9] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="space-y-2 lg:col-span-7">
            <p className="font-mono text-xs text-[#3478c8]">
              05 / KONTAK SINGROUP
            </p>
            <h2
              id="kontak-heading"
              className="text-3xl font-bold leading-tight tracking-tight text-[#18181b] sm:text-4xl"
            >
              Diskusikan kebutuhan website atau sistem Anda bersama tim SINGROUP.
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-[#52525b] lg:col-span-5">
            Pesan yang dikirim tersimpan langsung ke tabel{" "}
            <code className="font-mono text-xs text-[#18181b]">
              company_messages
            </code>{" "}
            di Supabase dan langsung tampil pada panel arsip di samping.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-5 rounded-2xl border border-[#e4e4e7] bg-white p-6 sm:p-8 lg:col-span-5"
          >
            {selectedPkg && (
              <div className="flex items-center justify-between gap-2 rounded-[10px] border border-[#bfdbfe] bg-[#eaf2f9] px-3.5 py-2.5 text-xs text-[#10243a]">
                <span>
                  Paket dipilih: <strong>{selectedPkg.name}</strong> (
                  {selectedPkg.price})
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedPkg(null)}
                  aria-label="Hapus pilihan paket"
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md hover:bg-[#dbeafe]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="contact-name"
                className="block text-xs font-medium text-[#52525b]"
              >
                Nama Lengkap
              </label>
              <input
                id="contact-name"
                name="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nama lengkap Anda"
                className="min-h-11 w-full rounded-[10px] border border-[#e4e4e7] bg-[#f8faf9] px-3.5 py-2.5 text-sm text-[#18181b] transition-colors placeholder:text-[#71717a] focus:border-[#3478c8] focus:bg-white"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="contact-email"
                className="block text-xs font-medium text-[#52525b]"
              >
                Alamat Email
              </label>
              <input
                id="contact-email"
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com"
                className="min-h-11 w-full rounded-[10px] border border-[#e4e4e7] bg-[#f8faf9] px-3.5 py-2.5 text-sm text-[#18181b] transition-colors placeholder:text-[#71717a] focus:border-[#3478c8] focus:bg-white"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="contact-message"
                className="block text-xs font-medium text-[#52525b]"
              >
                Kebutuhan Proyek
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tuliskan paket atau kebutuhan website Anda..."
                className="w-full resize-y rounded-[10px] border border-[#e4e4e7] bg-[#f8faf9] px-3.5 py-2.5 text-sm text-[#18181b] transition-colors placeholder:text-[#71717a] focus:border-[#3478c8] focus:bg-white"
              />
            </div>

            {formError && (
              <p
                role="alert"
                className="rounded-[10px] border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2.5 text-sm text-[#b91c1c]"
              >
                {formError}
              </p>
            )}

            {formSuccess && (
              <p
                role="status"
                className="rounded-[10px] border border-[#bbf7d0] bg-[#dcfce7] px-3.5 py-2.5 text-sm text-[#15803d]"
              >
                {formSuccess}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-12 w-full items-center justify-center rounded-[10px] bg-[#18181b] px-5 py-3 text-sm font-medium text-white transition-colors duration-200 hover:bg-[#27272a] disabled:opacity-50"
            >
              {submitting ? "Mengirim Pesan..." : "Kirim Pesan ke SINGROUP"}
            </button>
          </form>

          <div className="flex flex-col rounded-2xl border border-[#e4e4e7] bg-white p-6 sm:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e4e4e7] pb-4">
              <div>
                <h3 className="text-base font-semibold text-[#18181b]">
                  Arsip Pesan Masuk
                </h3>
                <p className="font-mono text-xs text-[#71717a]">
                  GET /api/company-profile · maks. 20 terbaru
                </p>
              </div>
              <button
                type="button"
                onClick={() => void fetchMessages()}
                disabled={listState.kind === "loading"}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] border border-[#e4e4e7] bg-[#f1f5f4] px-3.5 py-2 text-xs font-medium text-[#18181b] transition-colors duration-200 hover:bg-[#eaf2f9] hover:text-[#3478c8] disabled:opacity-50"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {listState.kind === "loading" ? "Memuat..." : "Muat Ulang"}
                </span>
              </button>
            </div>

            <div className="flex-1 pt-4">
              {listState.kind === "loading" && (
                <p className="py-10 text-center text-sm text-[#52525b]">
                  Mengambil pesan terbaru dari Supabase...
                </p>
              )}

              {listState.kind === "error" && (
                <div className="space-y-3 rounded-xl border border-[#fecaca] bg-[#fef2f2] p-4">
                  <p className="text-sm text-[#b91c1c]">{listState.message}</p>
                  <button
                    type="button"
                    onClick={() => void fetchMessages()}
                    className="inline-flex min-h-10 items-center rounded-[10px] border border-[#fecaca] bg-white px-3 py-1.5 text-xs font-medium text-[#b91c1c] hover:bg-[#fee2e2]"
                  >
                    Coba Lagi
                  </button>
                </div>
              )}

              {listState.kind === "ready" && listState.items.length === 0 && (
                <div className="flex h-full min-h-52 flex-col items-center justify-center rounded-xl border border-dashed border-[#e4e4e7] bg-[#f8faf9] p-6 text-center">
                  <p className="text-sm font-medium text-[#18181b]">
                    Belum ada pesan tersimpan.
                  </p>
                  <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#52525b]">
                    Kirim pesan pertama melalui formulir di samping atau klik salah satu paket di bagian Pricelist.
                  </p>
                </div>
              )}

              {listState.kind === "ready" && listState.items.length > 0 && (
                <ul className="divide-y divide-[#f1f5f4]">
                  {listState.items.map((item) => (
                    <li
                      key={item.id}
                      className="space-y-2 py-4 first:pt-0 last:pb-0"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-[#18181b]">
                            {item.name}
                          </p>
                          <p className="font-mono text-xs text-[#71717a]">
                            {item.email}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <time className="font-mono text-[11px] text-[#71717a]">
                            {formatTimestamp(item.created_at)}
                          </time>
                          <button
                            type="button"
                            onClick={() => void handleDelete(item.id)}
                            disabled={deletingId === item.id}
                            aria-label={`Hapus pesan dari ${item.name}`}
                            className="inline-flex min-h-10 items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-[#b91c1c] transition-colors hover:bg-[#fee2e2] disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              {deletingId === item.id ? "Menghapus..." : "Hapus"}
                            </span>
                          </button>
                        </div>
                      </div>
                      <p className="whitespace-pre-line text-sm leading-relaxed text-[#52525b]">
                        {item.message}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
