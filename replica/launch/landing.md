# Landing page — AkunLapis

Voice brand: Jujur, Ringkas, Tenang (lihat `replica/brand.md`).
Angle (dari `replica/fixes.md`, Opsi A): "Satu layar, semua akun terlihat."
Status: draf copy. Screenshot produk: belum ada screenshot final yang
disetujui untuk landing (prototipe diuji Playwright di 1440x900 dan 390x844,
tetapi screenshot landing belum diambil) — bagian screenshot di bawah
dibiarkan sebagai placeholder yang harus diisi dari prototipe, bukan dari
gambar yang dikarang.

## Hero

- Headline: **Semua akun Anda, terlihat dalam satu layar.**
- Penjelas: AkunLapis menyimpan tiap akun di lapisannya sendiri, menampilkan
  kuota dan status tiap akun, dan membiarkan Anda berganti akun tanpa
  login ulang.
- Tombol: **Coba AkunLapis — gratis**
- Catatan jujur di bawah tombol: Prototipe web. Data tersimpan di browser
  Anda. Tidak ada angka kuota yang ditampilkan bila Anda belum mengisinya.

## Masalah

Bagian ini TIDAK berisi kutipan reviewer, karena tidak ada review pengguna
target yang ditemukan (n = 0, lihat `replica/feedback.md`). Masalah di bawah
ini dirumuskan dari temuan terverifikasi `replica/diff.md`, dan dinyatakan
sebagai temuan diff, bukan sebagai keluhan pengguna.

1. **Anda tidak tahu akun mana yang masih bisa dipakai.** Kuota tiap akun
   tersebar di tiap sesi. Di prototipe web, kuota hanya tampil bila Anda
   mengisinya sendiri — dan bila belum diisi, tampilannya berkata "Belum
   diisi", bukan angka yang dikarang.
2. **Ganti akun berarti login ulang, dan sesi bisa tertukar.** Isolasi
   sesi penuh per akun adalah pekerjaan yang belum selesai di web
   (diff.md must-have #1, partial). AkunLapis memisahkan data tiap akun di
   browser ini dan menyimpan posisi switcher Anda, tetapi isolasi
   cookie/storage penuh baru bisa ditepati di aplikasi Android native.

## Cara kerja (3 langkah)

1. **Tambah akun.** Beri nama akun Anda. Tidak ada akun contoh — aplikasi
   mulai kosong.
2. **Isi kuota dari situs kerja.** Salin angka kuota Weekly dan Token
   Tambahan, simpan di AkunLapis. Waktu sync dicatat dari waktu nyata
   saat Anda menyimpan.
3. **Ganti akun dari switcher.** Ketuk tombol mengambang, pilih akun,
   lanjutkan kerja. Posisi tombol tersimpan.

## Fitur (terikat pada perbaikan di fixes.md)

- **Daftar akun dengan filter Semua, Aktif, Baru.** Lihat semua akun dalam
  satu layar, lengkap dengan pill status sesi dan badge pesan belum dibaca.
- **Bar kuota Weekly dan Token Tambahan per akun.** Persen terpakai dan
  tanggal reset, dari angka yang Anda isi sendiri.
- **Monitor dan ringkasan Ops.** Telemetri hanya dari data nyata yang
  tersedia di browser ini; yang tidak tersedia dinyatakan tidak berlaku.
- **Notifikasi dalam aplikasi.** Setiap notifikasi membuka workspace akun
  terkait. Tidak ada notifikasi sistem di web.
- **Catatan dan tugas per akun.** Workspace tiap akun punya catatan dan
  daftar tugasnya sendiri.
- **Upload staging maks 10 MB.** File disimpan sebagai staging lokal,
  hanya metadata yang dicatat.

## Bukti

Bagian ini sengaja kosong. Belum ada testimoni, jumlah pengguna, rating,
atau logo pers. Jangan isi bagian ini sebelum ada bukti nyata dari pengguna
beta yang memberi izin.

## Pricing

| Tier | Harga | Untuk siapa |
| --- | --- | --- |
| Pribadi | Gratis | Satu orang, akun sebanyak yang dibutuhkan, semua fitur prototipe web |
| Pro | Belum tersedia | — |
| Tim | Belum tersedia | — |

Detail di `pricing.md`. Tidak ada uji coba berbayar, tidak ada kartu yang
diminta. Bila tier berbayar ditambahkan nanti, produk Stripe harus dibuat
oleh pengguna — lihat `pricing.md`.

## FAQ

- **Apakah AkunLapis membaca kuota saya otomatis?**
  Tidak. Di prototipe web, Anda mengisi angka kuota sendiri dari situs
  kerja. AkunLapis tidak memanggil endpoint privat situs kerja dan tidak
  menyimpan kata sandi atau cookie situs kerja.
- **Apakah sesi tiap akun benar-benar terisolasi?**
  Di web, data tiap akun dipisah di browser ini, tetapi cookie dan storage
  tidak terisolasi seperti WebView Android. Isolasi penuh adalah pekerjaan
  Android native yang belum dikerjakan.
- **Di mana data saya disimpan?**
  Di browser Anda (localStorage, key `akunlapis-v1`). Tidak ada server
  AkunLapis yang menyimpan data Anda.
- **Bisakah saya mengimpor akun dari alat sejenis?**
  Belum. Importer belum dibangun. Bila Anda memakai alat multi-akun lain,
  tambah akun secara manual untuk sekarang.
- **Apakah AkunLapis aplikasi resmi situs kerja?**
  Bukan. AkunLapis adalah container multi-akun buatan independen, bukan
  aplikasi resmi dan tidak berafiliasi dengan situs kerja mana pun.
- **Berapa biaya AkunLapis?**
  Prototipe web ini gratis. Tidak ada tier berbayar saat ini.

## Ajakan terakhir

**Lihat semua akun Anda dalam satu layar — mulai dari akun pertama.**
Tambah akun, isi kuotanya, dan ganti akun tanpa login ulang.
