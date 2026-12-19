# 05 — Ticket Management
## UI/UX Design Specification

**Route:** `/tiket`  
**Product type:** Event ticket booking platform  
**Design direction:** Modern Event Commerce  
**Primary objective:** Membantu pengguna menemukan event, memilih tiket, melakukan pemesanan, dan mengakses tiket digital.

---

## 1. Product Overview

Modul Tiket dirancang sebagai platform pemesanan tiket acara atau event.

Pengalaman pengguna berpusat pada discovery event, informasi acara, pemilihan kategori tiket, checkout, dan akses tiket digital.

Dokumen ini mengasumsikan konteksnya adalah tiket event. Jika tugas yang dimaksud adalah helpdesk atau tiket pengaduan, information architecture perlu disesuaikan.

## 2. Visual Identity

### Mood

- Energetic, modern, confident.
- Editorial event photography.
- Strong typography and clear CTA.
- Memiliki karakter lebih ekspresif dibanding Inventory dan Library.
- Tetap menjaga keterbacaan dan alur transaksi.

### Color palette

| Token | Hex | Usage |
|---|---|---|
| Event Ink | `#111827` | Main text and dark sections |
| Event Navy | `#17243A` | Header and footer |
| Electric Blue | `#3B82F6` | Primary CTA |
| Violet | `#7656D6` | Secondary event accent |
| Soft Blue | `#EEF4FF` | Highlight surfaces |
| Canvas | `#F8FAFC` | Main background |
| Surface | `#FFFFFF` | Cards |
| Muted | `#64748B` | Supporting text |
| Border | `#E2E8F0` | Dividers |
| Sold Out | `#DC5555` | Sold-out status |

Gunakan foto event sebagai sumber warna visual utama. Violet hanya aksen sekunder; jangan mencampur terlalu banyak warna dalam satu komponen.

### Typography

- Geist Sans atau Inter.
- Headline event harus menonjol.
- Tanggal, lokasi, dan harga harus mudah dipindai.
- Gunakan angka yang jelas untuk harga dan jumlah tiket.

## 3. Information Architecture

### Customer

| Page | Content |
|---|---|
| Home | Featured events and discovery |
| Events | Event catalog |
| Event Detail | Event information |
| Ticket Selection | Ticket categories and quantity |
| Checkout | Buyer information and order summary |
| Booking Result | Booking status |
| My Tickets | Purchased tickets |
| Ticket Detail | Digital ticket and QR code |

### Admin (if required)

| Page | Content |
|---|---|
| Dashboard | Booking and sales overview |
| Events | Event CRUD |
| Ticket Types | Ticket category and quota |
| Bookings | Booking records |
| Payments | Payment verification |
| Check-in | Ticket validation |
| Reports | Sales and attendance reports |

## 4. Customer Experience

### A. Header

- Logo.
- Explore Events.
- Search.
- My Tickets.
- Account menu.

Mobile navigation harus tetap memberi akses cepat ke pencarian dan tiket pengguna.

### B. Homepage

1. Featured event dengan foto kuat.
2. Search events.
3. Category filters.
4. Upcoming events.
5. Popular events jika data tersedia.
6. Footer.

Gunakan satu featured event utama, bukan banyak banner yang saling bersaing.

### C. Event Listing

Event card menampilkan:
- Event image.
- Event title.
- Date.
- Location.
- Starting price jika tersedia.
- Availability atau status.

Filter dapat mencakup kategori, tanggal, dan lokasi jika data mendukung.

### D. Event Detail

Informasi:
- Event banner.
- Event title.
- Date and time.
- Venue.
- Description.
- Organizer.
- Ticket types.
- Terms and conditions.

CTA: Choose Ticket.

### E. Ticket Selection

- Daftar kategori tiket.
- Harga per kategori.
- Sisa kuota hanya jika tersedia dari data.
- Quantity selector.
- Subtotal.
- CTA Continue.

Beri penjelasan yang jelas jika kategori tiket sudah habis.

### F. Checkout

- Buyer information.
- Contact details.
- Ticket summary.
- Price breakdown.
- Payment method yang benar-benar didukung.
- Confirmation action.

Tampilkan total akhir secara jelas sebelum konfirmasi.

### G. Digital Ticket

Tampilkan:
- Event name.
- Ticket holder.
- Ticket type.
- Booking reference.
- QR code atau barcode yang terhubung ke data tiket.
- Ticket status.

QR code harus berasal dari identifier tiket yang valid, bukan gambar dekoratif atau kode statis yang sama untuk semua pengguna.

## 5. Admin UI

Jika area admin termasuk scope:
- Gunakan sidebar navigation.
- Dashboard berisi booking summary dan event overview.
- Event management menggunakan form terstruktur.
- Ticket quota harus mudah dipantau.
- Booking table menyediakan filter status.
- Check-in interface harus cepat dan jelas.

## 6. Components

| Component | Responsibility |
|---|---|
| EventNavbar | Customer navigation |
| EventSearch | Search events |
| EventCard | Event preview |
| EventCategoryFilter | Event filtering |
| EventDetailHeader | Event information |
| TicketTypeCard | Ticket selection |
| QuantitySelector | Ticket quantity |
| BookingSummary | Price breakdown |
| CheckoutForm | Buyer details |
| DigitalTicket | Ticket display |
| QRCodeDisplay | Ticket verification code |
| BookingStatus | Booking state |
| BackToPortal | Return to Portal ATI |

## 7. Booking States

Gunakan status yang merepresentasikan kondisi transaksi sebenarnya.

Contoh:
- Pending.
- Awaiting Payment.
- Paid.
- Confirmed.
- Cancelled.
- Expired.
- Checked In.

Jangan menampilkan status yang tidak didukung oleh proses backend.

## 8. Interaction & Validation

- Jumlah tiket harus valid.
- Pemesanan tidak boleh melebihi kuota tersedia.
- Harga harus berasal dari data kategori tiket.
- Checkout memvalidasi data pembeli.
- Booking reference harus unik.
- QR code harus dapat diverifikasi.
- Tiket yang sudah checked-in tidak boleh digunakan kembali.
- Payment status hanya berubah berdasarkan hasil proses pembayaran atau verifikasi yang valid.

## 9. Responsive Behavior

- Desktop: event grid 3 kolom.
- Tablet: 2 kolom.
- Mobile: 1 kolom atau 2 kolom sesuai ukuran card.
- Event detail menggunakan layout bertumpuk.
- Checkout menjadi satu kolom.
- Digital ticket harus nyaman ditampilkan pada layar ponsel.

## 10. Do / Don't

**Do**
- Gunakan foto event yang relevan.
- Tonjolkan tanggal, lokasi, dan harga.
- Buat pemilihan tiket sederhana.
- Tampilkan ringkasan biaya.
- Buat digital ticket mudah diakses.

**Don't**
- Jangan membuat QR code statis untuk semua tiket.
- Jangan menampilkan kuota palsu.
- Jangan menyembunyikan biaya.
- Jangan membuat checkout terlalu panjang.
- Jangan menggunakan banyak banner promosi sekaligus.

## 11. Acceptance Criteria

- Pengguna dapat menemukan dan melihat detail event.
- Kategori tiket dan harga ditampilkan jelas.
- Pengguna dapat memilih jumlah tiket sesuai kuota.
- Checkout memvalidasi data pembeli.
- Status booking dapat dilihat.
- Tiket digital menampilkan identitas dan QR code unik jika fitur tersebut diimplementasikan.
- Admin dapat mengelola event dan booking jika termasuk scope.
- Back to Portal menuju `/`.
