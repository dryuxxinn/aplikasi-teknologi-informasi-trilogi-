# 01 — Company Profile
## UI/UX Design Specification

**Route:** `/company-profile`  
**Product type:** Corporate public website  
**Design direction:** Modern Corporate Editorial  
**Primary objective:** Membangun kepercayaan dan memperkenalkan identitas, layanan, serta kapabilitas perusahaan.

---

## 1. Product Overview

Company Profile adalah website publik yang menyampaikan informasi perusahaan kepada calon pelanggan, mitra, dan pengunjung.

Pengalaman utama berpusat pada pemahaman cepat: siapa perusahaan ini, apa yang dikerjakan, apa keunggulannya, dan bagaimana cara menghubunginya.

Website ini bukan admin dashboard. Gunakan komposisi editorial, foto berkualitas, headline kuat, dan navigasi yang sederhana.

## 2. Visual Identity

### Mood

- Profesional, terpercaya, matang, dan modern.
- Editorial layout dengan whitespace yang terukur.
- Fotografi perusahaan atau industri menjadi elemen visual utama.
- Hindari dekorasi berlebihan dan ilustrasi generik.

### Color palette

| Token | Hex | Usage |
|---|---|---|
| Corporate Navy | `#10243A` | Header, headline, footer |
| Deep Blue | `#1D4268` | Secondary surfaces |
| Action Blue | `#3478C8` | CTA dan link |
| Ice Blue | `#EAF2F9` | Soft section background |
| White | `#FFFFFF` | Main surface |
| Warm Gray | `#F5F6F7` | Alternate section |
| Text | `#17212B` | Body text |
| Muted | `#687684` | Supporting text |

Gunakan navy dan putih sebagai fondasi. Biru terang hanya untuk CTA, link, dan interactive states.

### Typography

- Geist Sans atau Inter.
- Headline tegas dengan ukuran besar.
- Body text nyaman dibaca, idealnya 15–17px.
- Gunakan serif hanya jika secara eksplisit menjadi identitas brand perusahaan; default project tetap sans-serif.

## 3. Information Architecture

| Page / Section | Content |
|---|---|
| Home | Hero, company introduction, key services, highlights |
| About | Company overview, history, vision, mission |
| Services | Daftar layanan dan detail |
| Portfolio | Project, case study, atau dokumentasi |
| Team | Leadership atau team profiles |
| Contact | Contact information dan inquiry form |

Untuk tugas dengan cakupan sederhana, bagian-bagian tersebut boleh disusun sebagai satu halaman panjang dengan anchor navigation.

## 4. Homepage Layout

### A. Header

- Logo perusahaan di kiri.
- Navigasi: Home, About, Services, Portfolio, Contact.
- CTA utama: Contact Us.
- Header sticky hanya jika membantu navigasi; jangan terlalu tinggi.
- Mobile menggunakan menu drawer.

### B. Hero

- Two-column layout pada desktop.
- Kiri: eyebrow, headline, deskripsi singkat, CTA.
- Kanan: foto perusahaan, fasilitas, produk, atau aktivitas kerja.
- Headline harus menjelaskan value perusahaan, bukan sekadar “Welcome to Our Website”.
- Gunakan overlay hanya bila diperlukan untuk keterbacaan.

### C. Company Overview

- Ringkasan perusahaan.
- Visi dan misi.
- Fakta perusahaan hanya jika datanya tersedia dan dapat diverifikasi.
- Gunakan layout teks dan foto yang seimbang.

### D. Services

- Grid 3 kolom pada desktop.
- Setiap item memiliki icon, nama layanan, deskripsi singkat, dan link detail bila tersedia.
- Hindari card dengan bayangan berat.

### E. Portfolio / Highlights

- Gunakan foto atau thumbnail yang konsisten.
- Tampilkan judul, kategori, dan ringkasan.
- Jangan menampilkan proyek fiktif sebagai portofolio nyata.

### F. Contact

- Informasi alamat, email, telepon, dan jam layanan jika tersedia.
- Form dengan nama, email, subject, dan message.
- Tampilkan validasi dan feedback pengiriman.

### G. Footer

- Logo dan ringkasan singkat.
- Navigasi penting.
- Kontak dan social links yang benar-benar tersedia.
- Copyright.

## 5. Components

| Component | Responsibility |
|---|---|
| CorporateNavbar | Main navigation |
| HeroSection | Brand introduction |
| CompanyIntro | Company summary |
| ServiceGrid | Service listing |
| PortfolioGrid | Project showcase |
| TeamGrid | Team listing |
| ContactForm | Inquiry form |
| CorporateFooter | Footer information |
| BackToPortal | Return to Portal ATI |

## 6. Interaction & States

- Navigation anchor scroll dengan offset header.
- CTA mengarah ke section atau halaman yang tepat.
- Form mempunyai idle, submitting, success, dan error state.
- Image mempunyai alt text.
- Link eksternal membuka tujuan yang benar.
- Tambahkan loading state hanya ketika memang ada proses asynchronous.

## 7. Responsive Behavior

- Desktop: hero dua kolom dan grid layanan.
- Tablet: hero dapat menjadi satu kolom; grid dua kolom.
- Mobile: satu kolom, navigasi drawer, CTA mudah dijangkau.
- Pastikan foto tidak terpotong sehingga konteks penting hilang.

## 8. Do / Don't

**Do**
- Gunakan foto perusahaan yang relevan.
- Buat headline spesifik dan informatif.
- Jaga konsistensi grid dan alignment.
- Gunakan whitespace untuk membangun kesan premium.

**Don't**
- Jangan gunakan tampilan admin dashboard.
- Jangan menambahkan statistik perusahaan tanpa data.
- Jangan memakai terlalu banyak gradient.
- Jangan memenuhi halaman dengan card yang seragam.
- Jangan membuat informasi kontak atau profil perusahaan fiktif.

## 9. Acceptance Criteria

- Pengunjung dapat memahami profil perusahaan dari halaman utama.
- Navigasi menuju seluruh bagian bekerja.
- Informasi layanan dan kontak tersaji jelas.
- Form memiliki validasi dan feedback.
- Tampilan responsif di desktop dan mobile.
- Tombol Back to Portal tersedia dan menuju `/`.
