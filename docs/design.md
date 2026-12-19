# DESIGN.md
# Portal Tugas ATI: UI/UX Design System

> A Modern Tech / Premium SaaS academic application hub built with Midnight Navy, Electric Blue, Cool Gray, and Geist Sans.

**Project:** Portal Tugas ATI  
**Design Direction:** Modern Tech / Premium SaaS  
**Visual Identity:** Clean, developer-oriented, spacious, and high-contrast  
**Primary Palette:** Midnight Navy `#0F172A`, Electric Blue `#2563EB`, Cool Gray `#F8FAFC`  
**Typography:** Geist Sans (exclusively sans-serif) & Geist Mono  
**Default Theme:** Light Mode  
**Design Philosophy:** Clarity, intentional whitespace, and technical precision.

---

# 1. Design Philosophy

## 1.1 Overview

Portal Tugas ATI menggunakan pendekatan **Modern Tech / Premium SaaS** yang terinspirasi dari produk perangkat lunak modern berorientasi developer.

Desain memprioritaskan hierarki tipografi yang kuat, kontras tinggi pada mode terang, ruang kosong (*whitespace*) yang disengaja, serta komposisi yang bersih tanpa elemen dekoratif yang tidak perlu.

## 1.2 Core Principles

### Clarity Over Decoration
Setiap elemen visual harus melayani fungsi, hierarki, atau navigasi. Hilangkan statistik palsu, badge dekoratif, dan indikator progres yang tidak diperlukan.

### Strong Typographic Hierarchy
Gunakan skala ukuran, ketebalan huruf, dan jarak baris (*line-height*) pada **Geist Sans** untuk membedakan headline utama, sub-bagian, deskripsi, dan metadata teknis.

### Intentional Whitespace
Berikan jarak antar-bagian yang lapang agar halaman terasa tenang, mudah dipindai, dan tidak sesak seperti template admin dashboard.

### Consistency Across Modules
Seluruh modul menggunakan token warna, font, radius, dan pola interaksi yang sama sambil menyesuaikan struktur halaman dengan fungsi masing-masing aplikasi.

---

# 2. Color System

## 2.1 Brand & Accent Palette

| Token | Hex | Usage |
|---|---|---|
| Midnight Navy | `#0F172A` | Primary headings, high-contrast brand marks, architectural panels |
| Navy Soft | `#1E293B` | Secondary dark surfaces, hover on dark controls |
| Electric Blue | `#2563EB` | Primary interactive CTAs, active states, focus rings |
| Electric Blue Hover | `#1D4ED8` | Primary button hover state |
| Electric Blue Soft | `#EFF6FF` | Subtle tinted highlight surfaces & active icon backgrounds |
| Electric Blue Border | `#BFDBFE` | Subtle highlight border on active/hover states |

## 2.2 Neutral & Surface Palette (Light Mode Default)

| Token | Hex | Usage |
|---|---|---|
| Page Background | `#F8FAFC` | Primary page canvas (Cool Gray 50) |
| Surface White | `#FFFFFF` | Cards, navigation bar, primary content containers |
| Subtle Surface | `#F1F5F9` | Secondary controls, icon containers, subtle panels (Cool Gray 100) |
| Foreground | `#0F172A` | Primary text (WCAG AAA on `#FFFFFF` and `#F8FAFC`) |
| Secondary Text | `#475569` | Body descriptions and supporting copy (Cool Gray 600) |
| Muted Text | `#64748B` | Captions, metadata, route paths (Cool Gray 500) |
| Border | `#E2E8F0` | Structural borders and section dividers (Cool Gray 200) |

## 2.3 Semantic Colors

| Token | Hex | Soft Surface | Usage |
|---|---|---|---|
| Success | `#15803D` | `#DCFCE7` | Completed status, active DB connection |
| Warning | `#B45309` | `#FEF3C7` | Unconfigured state, low stock warning |
| Danger | `#B91C1C` | `#FEE2E2` | Errors and destructive actions |
| Info | `#1D4ED8` | `#EFF6FF` | Development status, informational notices |

## 2.4 Color Usage Rules

- Light mode (`#F8FAFC` / `#FFFFFF`) adalah tampilan default seluruh platform.
- Midnight Navy (`#0F172A`) digunakan untuk tipografi utama dan blok visual arsitektur tertentu, bukan menjadikan seluruh halaman gelap.
- Electric Blue (`#2563EB`) digunakan secara terukur pada aksi utama, tautan aktif, dan indikator fokus.
- Dilarang menggunakan baby pink, pastel pink, atau gradien neon dekoratif.

---

# 3. Typography

## 3.1 Font Family

- **Primary Font:** `Geist Sans` (sans-serif exclusively)
- **Monospace Font:** `Geist Mono` (khusus untuk nomor modul, route URL, dan metadata teknis)

## 3.2 Typography Scale

| Element | Size | Weight | Tracking / Leading |
|---|---|---|---|
| Hero Display | `44–64px` | `700` | `-0.03em` / `1.06` |
| Section H2 | `28–36px` | `700` | `-0.02em` / `1.15` |
| Card H3 | `18–20px` | `600` | `-0.01em` / `1.3` |
| Body Lead | `16–18px` | `400` | `0` / `1.65` |
| Body Default | `15–16px` | `400` | `0` / `1.6` |
| Label / Meta | `13–14px` | `500` | `0` / `1.4` |

## 3.3 Typography Rules

- Gunakan **Geist Sans** secara eksklusif; dilarang menggunakan font serif.
- Hindari teks yang terlalu kecil (`< 12px`) untuk konten utama.
- Prioritaskan keterbacaan dan proporsi paragraf (`max-w-xl` / `max-w-2xl`).

---

# 4. Layout & Spacing

| Property | Value |
|---|---|
| Max Container Width | `1280px` (`max-w-7xl`) |
| Navbar Height | `72px` |
| Section Vertical Rhythm | `80–112px` (`py-20` to `py-28`) |
| Card Border Radius | `16px` (`rounded-2xl`) |
| Button & Input Radius | `10px` (`rounded-[10px]`) |
| Default Border | `1px solid #E2E8F0` |
| Minimum Touch Target | `44px` (`min-h-11`) |

---

# 5. Portal Homepage Structure

Portal homepage berperan sebagai **Application Hub** yang tenang, tajam, dan terstruktur:

1. **Navigation Bar (`72px`):** Wordmark `Portal Tugas ATI` dengan mark geometris Midnight Navy, navigasi bersih (`Home`, `Tentang`, `Profil`, `Aplikasi`), dan menu mobile responsif.
2. **Hero Section:** Headline besar **Geist Sans**, deskripsi ringkas tanpa pill badge dekoratif di atas H1, dua CTA fungsional, serta visual arsitektur **Modular Monolith** di sisi kanan yang menggambarkan hubungan Portal, 5 modul aktif, dan backend Supabase.
3. **About & Student Profile:** Informasi arsitektur platform dan profil mahasiswa (**Bergas Ahmad Ardiansyah · Rekayasa Perangkat Lunak · Universitas Trilogi**).
4. **Application Directory:** Grid responsif (3 kolom desktop, 2 kolom tablet, 1 kolom mobile) dengan filter status, hierarki kartu yang bersih, ikon relevan, dan transisi hover halus.
5. **System Connectivity Strip:** Status koneksi live `/api/health` ke Supabase dalam format ringkas dan fungsional.
6. **Footer:** Identitas portal, informasi mahasiswa, tautan cepat menuju modul aktif, dan hak cipta.

---

# 6. Restrictions

Hindari pola berikut di seluruh antarmuka:

- Font serif dalam bentuk apa pun.
- Warna baby pink atau pastel pink.
- Halaman gelap penuh (*dark mode default*) tanpa alasan fungsional.
- Gradien berlebihan atau glassmorphism di banyak permukaan sekaligus.
- Template admin dashboard generik pada halaman Portal.
- Statistik palsu, badge dekoratif, atau progress bar palsu.
- Teks terlalu kecil atau kontras di bawah WCAG AA.
