# Pricing — AkunLapis

Tanggal: 2026-12-10
Voice brand: Jujur, Ringkas, Tenang.

## Harga yang dibaca (URL dan tanggal)

| Produk | Harga yang tercatat | Sumber | Tanggal baca |
| --- | --- | --- | --- |
| Target (Muse Multi) | Gratis — proyek GitHub open-source, APK lewat GitHub Releases, tidak ada halaman pricing dan tidak ada pembayaran | https://github.com/gustitriprayoga/muse-multi (README + Releases, dibaca 2026-12-10) | 2026-12-10 |
| Muse milik Meta (alternatif 1 — platform yang dipakai banyak akun) | Free $0; Power $20/bulan (500M token/minggu); Max $100/bulan (3B token) | https://multilogin.com/blog/facebook-ai-agent-review-meta-muse-ai-features-pricing-and-limits/ (ditemukan lewat pencarian 2026-12-10) | 2026-12-10 |
| Parallel App / Aplikasi Paralel (alternatif 2 — aplikasi multi-akun di Google Play) | Akun ganda gratis; VIP berbayar untuk akun tak terbatas dan tanpa iklan (harga VIP tidak tercatat di hasil pencarian) | https://play.google.com/store/apps/details?id=com.excean.parallelspace&hl=id&gl=US (ditemukan lewat pencarian 2026-12-10) | 2026-12-10 |

Catatan: harga alternatif dicatat dari hasil pencarian web, bukan dari
pembelian atau akun berbayar. Harga bisa berubah; cek ulang sebelum
mengutipnya di materi publik.

## Keluhan harga dan penagihan dari review

Tidak ada. Jumlah review target yang dibaca adalah 0 (lihat
`replica/feedback.md`), jadi tidak ada keluhan harga/penagihan yang bisa
dikutip. Target sendiri gratis, jadi tidak ada yang perlu diperbaiki dari
sisi penagihan target.

## Model yang dipilih

**Satu tier gratis. Tidak ada tier berbayar saat ini.**

| Tier | Harga | Untuk siapa | Isi |
| --- | --- | --- | --- |
| Pribadi | Gratis, selamanya untuk prototipe ini | Satu orang dengan banyak akun | Akun tanpa batas, filter akun, bar kuota Weekly dan Token Tambahan, Monitor dan ringkasan Ops, notifikasi dalam aplikasi, catatan dan tugas per akun, upload staging maks 10 MB |

Alasan: produknya adalah prototipe web lokal (data di browser, tanpa
server, tanpa akun server, tanpa sync cloud). Menjual tier berbayar untuk
prototipe seperti ini tidak jujur — tidak ada layanan server yang dibayar
pengguna. Tier berbayar hanya masuk akal bila ada layanan yang benar-benar
berjalan (misalnya sync cloud terenkripsi atau aplikasi Android native),
dan itu belum ada.

## Bila tier berbayar ditambahkan nanti (rencana, bukan janji)

- Tier Pro (untuk satu orang yang butuh sync antar perangkat) dan tier Tim
  (untuk tim kecil yang berbagi pantauan kuota) hanya boleh diumumkan bila
  layanannya sudah berjalan.
- Perbaikan penagihan yang wajib ada sebelum tier berbayar diumumkan:
  pembatalan satu klik, email pengingat renewal yang jelas, dan tanpa
  lonjakan harga per seat yang mengejutkan.
- Produk dan harga Stripe yang harus dibuat (oleh pengguna, bukan oleh
  agen — jangan buat akun Stripe di sini): TIDAK ADA untuk saat ini, karena
  tidak ada tier berbayar. Bila Pro/Tim jadi dibangun, produk Stripe yang
  harus dibuat pengguna adalah: (1) langganan bulanan Pro, (2) langganan
  tahunan Pro, (3) langganan bulanan Tim per seat — masing-masing dengan
  harga yang ditetapkan pengguna saat itu, bukan harga yang dikarang di
  dokumen ini.
