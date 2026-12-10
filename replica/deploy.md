# Deploy checklist: AkunLapis (prototipe web)

Date: 2026-12-10  Commit: tidak ada commit git (proyek belum di-version control)  Go from user: belum — langkah ini hanya preflight, bukan deploy

Keputusan: **DEPLOY DITAHAN.** Preflight masih gagal pada beberapa item (lihat di bawah).
Sesuai skill replica_deploy, deploy dihentikan bila ada satu kegagalan. Tidak ada
akun hosting yang dibuat, tidak ada domain yang dibeli, tidak ada kartu/password/
live key yang dimasukkan, tidak ada repo yang dihubungkan ke Vercel/Netlify,
tidak ada DNS yang diatur, tidak ada proyek database produksi, dan Stripe tidak
dipindah ke live mode (tidak ada Stripe di prototipe ini).

Pembaruan 2026-12-10 (perbaikan web): 10 string voice baru diterapkan dan test
dijalankan ulang (63/63), privacy policy + terms ditulis, aset brand dibuat dan
dipasang, dan production build diputuskan sebagai situs statis (lihat item di
bawah). Item yang tertutup dicentang dengan bukti; item yang masih gagal tetap
gagal dengan alasan jujur.

Pembaruan 2026-12-10 15:54 WIB (waitlist, dukungan, log error lokal): halaman
waitlist + dukungan dibuat dan ditautkan di footer, log error lokal ditambahkan
ke `app.js` dan panel Monitor, test dijalankan ulang (63/63 Playwright,
25/25 smoke — 22 lama + 3 baru untuk log error), single-file diregenerasi
(72.259 byte). Item yang tertutup dicentang dengan bukti di bawah; analytics/
uptime eksternal tetap belum live.

## Preflight (semua harus lolos)

- [x] e2e suite green: **63 passed / 63, 0 gagal** — dijalankan ulang 2026-12-10
  15:53 WIB setelah halaman waitlist/dukungan dan log error lokal ditambahkan,
  durasi 1,3 menit, `npx playwright test`. Smoke test lapisan data Node: 25 lulus,
  0 gagal (22 lama + 3 baru untuk log error: cap 20, log rusak, hapus log).
  `node --check app/app.js` lolos. Lolos.
- [x] no open S1 or S2 bugs — 0 terbuka (replica/bugs.md: BUG-001 s.d. BUG-006
  semua fixed; S1: 0, S2: 1 sudah diperbaiki). Lolos.
- [ ] parity: all must-haves done — **GAGAL.** `parity.py` dijalankan ulang
  2026-12-10: skor **72,0 / 100**, must-have **7 dari 12** selesai, 5 partial:
  isolasi sesi multi-profil, WebView workspace, file chooser upload,
  DownloadManager, tombol Back WebView. Kelimanya hanya bisa ditutup Android
  native. Ambang ship 80 tidak tercapai. Pekerjaan web ini tidak mengubah
  features.csv dan tidak mengubah skor.
- [ ] rebrand sweep clean (`sweep.py` exit 0) — **GAGAL.** Dijalankan ulang
  2026-12-10: exit 1, 1 temuan: `app/app.js:10`
  `var EXTERNAL_SITE_URL = 'https://muse.ai';`. Temuan ini disengaja dan
  didokumentasikan (tautan keluar fungsional ke situs kerja, bukan sisa
  branding). **Keputusan yang dicatat:** tautan ini TIDAK dihapus hanya demi
  exit 0, karena tombol "Buka situs kerja di tab baru" adalah bagian dari
  alur inti workspace; menghapusnya merusak alur inti. Sweep tetap tidak
  bersih penuh dan skill mensyaratkan exit 0 tanpa pengecualian sebelum deploy.
- [x] store listing passes (`listing.py` exit 0), if shipping to stores —
  **0 errors, 0 warnings**, dijalankan ulang 2026-12-10. Lolos sebagai lint;
  belum ada pengiriman ke store.
- [x] production build passes — **LOLOS sebagai situs statis (keputusan
  2026-12-10).** Stack Next.js/Supabase dari architecture.md belum dibangun
  dan tidak ada spending yang diizinkan, jadi prototipe ini diputuskan
  di-deploy sebagai situs statis (`app/` + single-file), bukan Next.js.
  Bukti: `node --check app/app.js` lolos; `replica/multi-akun.html`
  diregenerasi dari `app/` terbaru pada 2026-12-10 15:54 WIB, **72.259 byte**
  (sebelumnya 69.288 byte); disajikan lewat `python3 -m http.server`, halaman
  utama, privacy, terms, waitlist, support, logo, favicon, icon, dan OG
  semuanya mengembalikan HTTP 200; Playwright 63/63 lulus tanpa console error
  fatal (satu-satunya pageerror saat verifikasi adalah error uji yang sengaja
  dilempar untuk membuktikan log error lokal bekerja). Tidak ada build
  Next.js/Vercel dan schema.sql belum pernah dijalankan — dinyatakan di sini,
  bukan disembunyikan.
- [~] privacy policy and terms live, every processor listed — **dokumen
  selesai, belum live.** `app/privacy.html` dan `app/terms.html` dibuat
  2026-12-10 (3.204 dan 2.943 byte), salinannya di
  `replica/launch/privacy.md` dan `replica/launch/terms.md`, dan keduanya
  ditautkan di footer aplikasi. Isinya jujur: data hanya di localStorage
  browser (key `akunlapis-v1`), tanpa server, tanpa akun, tanpa pelacakan,
  tanpa processor pihak ketiga — kecuali tautan keluar yang dibuka pengguna
  sendiri. Belum bisa disebut "live" karena belum ada situs live/host.
  Tidak ada processor pihak ketiga yang disembunyikan.
- [~] cookie banner — **tidak berlaku.** Aplikasi hanya memakai localStorage;
  tidak ada cookie non-esensial. Kata "cookie" di `app/` hanya merujuk pada
  indikator `cookieStored` (boolean yang ditandai user sendiri setelah login
  di situs kerja), bukan cookie browser. Tidak ada banner cookie, dan tidak
  diperlukan untuk prototipe ini. Bukan kegagalan.
- [x] account deletion works — **lolos (lokal).** `deleteAccount(id)` di
  `app/app.js`, menghapus akun beserta sesi, tugas, notifikasi, dan
  catatan, dengan konfirmasi (teks konfirmasi baru dari voice brand sudah
  diterapkan: "Akun, sesi, tugas, dan catatannya ikut terhapus dan tidak
  bisa dikembalikan."). Tercakup test F05 yang lulus pada rerun 2026-12-10.
  Catatan: penghapusan hanya lokal (localStorage); tidak ada akun server
  yang dihapus karena tidak ada server.
- [~] favicon, titles, OG image, emails, app icon are yours — **aset selesai
  dan terpasang, template email belum ada.** Dibuat 2026-12-10 dari logo
  brief (tiga lapis kartu bertumpuk, simbol + wordmark, Neo-Bento, dari nol,
  tanpa meniru logo original):
  `app/logo.svg` (650 byte), `app/favicon.svg` (526 byte),
  `app/favicon-32.png` (32x32, terverifikasi via PIL),
  `app/favicon-48.png` (48x48, terverifikasi),
  `app/icon-1024.png` (1024x1024 RGB tanpa transparansi, terverifikasi),
  `app/og-1200x630.png` (1200x630, terverifikasi). Favicon, meta OG
  (og:title, og:description, og:image), apple-touch-icon, dan logo di header
  sudah dipasang di `app/index.html`. Cek kontras WCAG: 14 pasang, 0 gagal AA
  (dijalankan ulang 2026-12-10). Yang belum: template email (tidak ada email
  di prototipe ini), dan `og:image` masih relatif (`og-1200x630.png`) —
  perlu URL absolut saat deploy ke domain. Judul halaman sudah milik
  AkunLapis.
- [x] waitlist + URL support — **selesai (lokal), 2026-12-10 15:54 WIB.**
  `app/waitlist.html` (4.541 byte) dan `app/support.html` (3.485 byte) dibuat
  dengan gaya Neo-Bento yang sama, ditautkan di footer aplikasi (bersama
  privacy/terms) dan salinannya ada di `replica/launch/waitlist.md` dan
  `replica/launch/support.md`. Waitlist menyimpan nama + email HANYA di
  localStorage browser pengguna (kunci `akunlapis-waitlist-v1`), dengan teks
  jujur di halaman itu bahwa daftar belum terkirim ke server mana pun dan
  perlu diisi ulang bila server waitlist dibangun nanti; jumlah yang
  ditampilkan adalah jumlah entri lokal browser itu, bukan jumlah global.
  Support berisi FAQ dari `launch/landing.md` dan tautan nyata ke GitHub
  Issues repo (https://github.com/harutohamakawa63-jpg/akunlapis/issues)
  sebagai jalur dukungan, dan menyatakan jujur tidak ada email support /
  live chat. Tidak ada alamat email support yang difabrikasi. Verifikasi
  browser nyata: formulir menyimpan 1 entri dengan email benar, duplikat
  ditolak, tautan Issues ada. Belum bisa disebut "live" karena belum ada
  situs live/host — sama seperti privacy/terms.

## Production

- [~] separate production database, backups on, migrations in the deploy —
  **tidak berlaku untuk prototipe statis ini.** Tidak ada server dan data
  hanya localStorage di browser pengguna; `replica/schema.sql` (4 tabel)
  belum pernah dijalankan. Bila AkunLapis suatu hari memakai server, item
  ini wajib dipenuhi (database produksi terpisah + backup + migrasi).
- [~] env vars set (names match .env.example) — **tidak berlaku untuk
  prototipe statis.** `app/.env.example` ada dan hanya berisi nama variabel
  tanpa nilai. Tidak ada host produksi dan tidak ada env var yang di-set.
- [~] Stripe live: products, prices, webhook endpoint + secret, one real
  purchase refunded — **tidak berlaku.** Tidak ada Stripe di prototipe ini;
  pricing satu tier gratis (`replica/launch/pricing.md`), tidak ada fitur
  berbayar.
- [~] OAuth redirect URIs and origins include the production domain —
  **tidak berlaku.** Tidak ada OAuth (tidak ada login Google/Apple).
- [~] Google OAuth verification approved (if using sensitive scopes) —
  **tidak berlaku.** Tidak ada OAuth.
- [~] email sending domain verified — **tidak berlaku.** Tidak ada email
  transaksional.

## Domain

- [ ] A @ -> **tidak ada.** Tidak ada domain yang dibeli.
- [ ] CNAME www -> **tidak ada.**
- [ ] SPF, DKIM, DMARC set — **tidak ada** (tidak ada domain, tidak ada email).
- [ ] canonical host chosen, the other redirects — **tidak ada.**
- [ ] HTTPS valid — **tidak ada situs live.**

## Watch

- [~] error tracking — **sebagian: log error lokal saja, eksternal belum live.**
  `app/app.js` kini menangkap `window.onerror` dan `unhandledrejection` dan
  menyimpan maksimal 20 entri terakhir di localStorage browser pengguna
  (kunci `akunlapis-errors-v1`, tidak pernah dikirim ke mana pun), ditampilkan
  di panel "Log error lokal" di halaman Monitor dengan tombol hapus log.
  Verifikasi browser nyata 2026-12-10: error uji yang dilempar tercatat di
  panel, tombol hapus mengosongkan log; smoke test ERR-1 s.d. ERR-3 lulus
  (cap 20, log rusak, hapus log). Ini BUKAN Sentry dan bukan error tracking
  eksternal — tidak ada akun analytics/Sentry yang dibuat. Analytics dan
  uptime eksternal tetap belum live (lihat di bawah).
- [ ] uptime checks — **tidak ada** (tidak ada situs live).
- [ ] analytics — **belum live.** Tidak ada analytics di prototipe.
- [ ] core flow done on the live site, desktop and phone — **tidak ada situs
  live.** Alur inti hanya teruji lokal via Playwright (63 test lulus).

## Pekerjaan yang selesai dalam perbaikan web 2026-12-10

- 10 string voice baru di `replica/brand.md` diterapkan ke `app/index.html`
  dan `app/app.js` (string 2 dan 3 sudah sesuai, jadi tidak berubah; judul
  notifikasi "Kuota disinkronkan" dan label pill "Sesi kedaluwarsa"
  dipertahankan sebagai label, bukan kalimat voice). Selector di
  `e2e/f01-add-account.spec.ts`, `e2e/f02-switch-account.spec.ts`, dan
  `e2e/f05-manage-account.spec.ts` diperbarui mengikuti string baru.
  Playwright 63/63 lulus, smoke data 22 lulus.
- Privacy policy + terms ditulis (HTML + salinan Markdown) dan ditautkan di
  footer.
- Aset brand dibuat dan dipasang (logo.svg, favicon.svg, favicon 32/48,
  icon 1024, OG 1200x630) dengan ukuran piksel terverifikasi.
- Production build diputuskan sebagai situs statis dan didokumentasikan;
  single-file diregenerasi (69.288 byte).

## Pekerjaan yang selesai dalam perbaikan web 2026-12-10 15:54 WIB
(waitlist, dukungan, log error lokal)

- Halaman waitlist (`app/waitlist.html` + `replica/launch/waitlist.md`) dan
  dukungan (`app/support.html` + `replica/launch/support.md`) dibuat dengan
  gaya Neo-Bento yang sama dan ditautkan di footer aplikasi (index, privacy,
  terms). Waitlist menyimpan nama + email hanya di localStorage browser
  pengguna (`akunlapis-waitlist-v1`) dengan teks jujur bahwa daftar belum
  terkirim ke server mana pun; support memakai tautan nyata GitHub Issues
  dan menyatakan tidak ada email support/live chat.
- Log error lokal: penangkap `window.onerror`/`unhandledrejection` di
  `app/app.js`, cap 20 entri di `akunlapis-errors-v1`, panel "Log error lokal"
  di Monitor dengan tombol hapus; 3 cek smoke baru (ERR-1 s.d. ERR-3) lulus.
  Kebijakan privasi diperbarui (HTML + Markdown) agar menyebut log lokal ini.
- Verifikasi: Playwright 63/63 lulus, smoke 25/25 lulus, `node --check`
  lolos, kontras WCAG 14 pasang 0 gagal AA, semua halaman dan aset HTTP 200,
  single-file diregenerasi (72.259 byte). `features.csv` TIDAK diubah:
  waitlist bukan fitur original, dan menambahkannya akan mengubah skor
  parity 72,0 yang mengukur perbandingan terhadap original.
- Repo GitHub https://github.com/harutohamakawa63-jpg/akunlapis sudah ada
  (52 file, commit terbaru 264b56b via upload web). Perubahan lokal langkah
  ini BELUM masuk repo — lihat daftar file di bawah.

## File yang berubah/baru dalam langkah ini (perlu di-upload ke repo GitHub)

- Baru: `app/waitlist.html`, `app/support.html`,
  `replica/launch/waitlist.md`, `replica/launch/support.md`.
- Diubah: `app/app.js` (log error lokal + panel Monitor),
  `app/index.html`, `app/privacy.html`, `app/terms.html` (tautan footer
  waitlist/dukungan; privacy juga menyebut log error lokal),
  `replica/launch/privacy.md` (menyebut log error lokal),
  `replica/multi-akun.html` (diregenerasi, 72.259 byte),
  `smoke-data.js` (3 cek baru ERR-1 s.d. ERR-3; total cek 25),
  `replica/deploy.md` (dokumen ini).

## Pekerjaan lain yang masih kurang (dari langkah sebelumnya)

- Cek trademark resmi (USPTO/EUIPO/WIPO/Kanada) dan cek domain untuk
  "AkunLapis" belum dijalankan.
- Error tracking, uptime check, dan analytics eksternal belum live
  (hanya log error lokal yang selesai).
- Domain belum dibeli (oleh pengguna), DNS + HTTPS belum diatur.
- Izin deploy dari pengguna belum diminta/diberikan — langkah ini memang
  berhenti di preflight.

## Syarat sebelum deploy bisa dilanjutkan

1. Tutup 5 must-have partial (jalan satu-satunya: Android native) atau
   putuskan secara eksplisit untuk ship web dengan batasan yang dinyatakan
   jujur — parity harus mencapai ambang dan must-have harus selesai menurut
   skill.
2. Sweep rebrand exit 0: putuskan nasib tautan keluar `https://muse.ai`
   (hapus, atau dapatkan pengecualian yang didokumentasikan dan diterima
   pengguna — skill saat ini mensyaratkan tanpa pengecualian; keputusan
   sementara dalam perbaikan ini: tautan dipertahankan karena bagian alur
   inti).
3. ~~Buat production build yang sesungguhnya~~ — **diputuskan: deploy sebagai
   situs statis** (didokumentasikan 2026-12-10, bukti di atas).
4. ~~Tulis dan publikasikan privacy policy + terms~~ — **dokumen selesai dan
   tertaut; "live" mengikuti deploy statis.**
5. ~~Buat favicon, app icon 1024, gambar OG/sosial 1200x630~~ — **selesai dan
   terpasang; tersisa template email dan URL absolut og:image saat deploy.**
6. Buat database produksi terpisah + backup + migrasi, dan set env var di host
   — hanya berlaku bila ada server; saat ini tidak berlaku (statis).
7. Pasang error tracking, uptime check, dan analytics eksternal —
   **sebagian:** log error lokal selesai (2026-12-10); eksternal (Sentry,
   uptime, analytics) tetap belum live dan butuh akun/layanan yang tidak
   dibuat di sini.
8. Beli domain (oleh pengguna), atur DNS + HTTPS, pilih canonical host.
9. ~~Buat waitlist + URL support~~ — **selesai (lokal) 2026-12-10; "live"
   mengikuti deploy statis.**
10. Jalankan cek trademark resmi dan cek domain.
11. ~~Terapkan 10 string voice baru + jalankan ulang 63 test Playwright~~ —
    **selesai 2026-12-10: 63/63 lulus.**
12. Minta izin deploy dari pengguna setelah preflight hijau, lalu uji alur
    inti di situs live dari desktop dan telepon.

URL live: belum ada. DNS records: belum ada. Pemantauan minggu pertama:
belum ada (tidak ada situs live).
