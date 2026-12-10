# Brand — AkunLapis

Tanggal: 2026-12-10
Dasar: `replica/fixes.md` (positioning Opsi A yang direkomendasikan: "Satu layar,
semua akun terlihat"), `replica/recon.md`, `replica/features.csv`.

## Nama

**Nama final: AkunLapis** (satu kata, dibaca "a-kun-la-pis").

### 20 kandidat

Deskriptif: Multi Akun, Akun Ganda, Ganti Akun, Tukar Akun, Akun Berlapis.
Gabungan kata: AkunLapis, RuangAkun, LapisAkun, SesiLapis, ProfilSaku, AkunKotak,
KotakAkun, SakuProfil, AkunRuang, AkunTumpuk.
Kata ciptaan: Akunara, Lapisa, Profilia.
Metafora: AkunLapis (lapisan = tiap akun lapisannya sendiri), RuangAkun (ruangan).
Kata kerja: GantiAkun, TukarAkun.

### 5 terbaik setelah saring

1. **AkunLapis** — lapis = tiap akun lapisannya sendiri, sesi tidak bercampur.
   Mendukung angle Opsi A dan janji isolasi.
2. RuangAkun — jelas, tapi generik dan panjang diucapkan.
3. SesiLapis — jelas soal isolasi, tapi "sesi" kurang dipahami pengguna awam.
4. ProfilSaku — mudah diingat, tapi "saku" tidak menjelaskan kuota/monitor.
5. TukarAkun — kata kerja yang kuat, tapi hanya menyebut ganti akun, bukan
   monitor kuota.

### Kenapa "Multi Akun" TIDAK dipertahankan

Nama prototipe "Multi Akun" **gagal filter skill** pada poin "tidak mirip dengan
aplikasi lain di kategori yang sama":

- Ada ekstensi Chrome bernama **"multiAkun — multi akun untuk situs apa pun"**
  (Chrome Web Store, https://chromewebstore.google.com/detail/multiaccounts-multi-accou/bjhogabbcklgmknmpkcibognokhlebkn?hl=id,
  ditemukan 2026-12-10) yang fungsinya nyaris sama: login ganda paralel untuk
  situs web apa pun. Nama "Multi Akun" nyaris identik dengan itu.
- "Multi Akun" juga dipakai sebagai nama generik oleh banyak aplikasi kloning
  akun di Google Play (2Accounts, Parallel App, dsb. — hasil pencarian
  2026-12-10). Sebagai frasa deskriptif Bahasa Indonesia, nama ini lemah
  dibedakan dan sulit dicari.
- Nama ini tidak mirip membingungkan dengan nama original (bukan plesetan,
  bukan akhiran -ly), pendek, dan mudah dieja — tapi gagal pada filter
  kemiripan kategori, jadi diganti.

### Perubahan yang diperlukan di codebase (sudah diterapkan 2026-12-10)

- `app/index.html`: judul dan h1 menjadi "AkunLapis".
- `app/app.js`: komentar header, `STORAGE_KEY` `'multi-akun-v1'` menjadi
  `'akunlapis-v1'`, string empty-state "mulai memakai AkunLapis".
- `app/tokens.css`: komentar header.
- `e2e/f02-switch-account.spec.ts`, `e2e/x-cross.spec.ts`, `smoke-data.js`,
  `e2e/helpers.ts`: referensi key lama dan komentar diperbarui.
- `replica/multi-akun.html`: diregenerasi dari `app/` (nama file dipertahankan
  sebagai nama file lama; isinya sudah AkunLapis).
- Konsekuensi: data localStorage dari key lama tidak terbawa ke key baru.
  Ini diterima karena prototipe belum launch; tidak ada migrasi.
- Verifikasi setelah rename: `node --check app/app.js` lolos, smoke test
  lapisan data Node 22 lulus, 0 gagal.

## Cek nama (2026-12-10)

| Cek | Hasil |
| --- | --- |
| Pencarian web "AkunLapis" + "AkunLapis aplikasi" | Tidak ada aplikasi dengan nama persis "AkunLapis" yang ditemukan. Hasil yang muncul adalah noise: kue lapis legit, karakter "Lapis", dan "Akun belajar.id". |
| Pencarian web "Multi Akun" (nama lama) | Tabrakan dengan ekstensi Chrome "multiAkun" — lihat di atas. |
| GitHub | `github.com/AkunLapis` mengembalikan 404 (tidak ada organisasi/pengguna itu) — sinyal lemah, bukan pembersihan. Cek handle GitHub untuk nama persis belum dijalankan lewat pencarian login. |
| X / Instagram / TikTok | Belum dijalankan. Cek Instagram lewat curl mengembalikan 302 (redirect login), tidak dapat disimpulkan. |
| App Store / Google Play | Pencarian web nama persis tidak menemukan aplikasi "AkunLapis". Pencarian "AkunLapis aplikasi" menampilkan Parallel App dan "Lapis" (aplikasi kepedulian sosial) — bukan nama yang sama. |
| Domain (whois / registrar) | Belum dijalankan. Domain yang mungkin (akunlapis.id / akunlapis.com) belum dicek ketersediaannya — jangan tulis "tersedia". |
| Trademark USPTO (tmsearch.uspto.gov) | Belum dijalankan sebagai pencarian. Halaman informasi situs merespons HTTP 200 lewat curl, tetapi pencarian merek tidak dilakukan. |
| Trademark EUIPO | Belum dijalankan — situs tidak merespons dari VM ini (curl 000). |
| Trademark WIPO Global Brand Database | Belum dijalankan — situs hanya mengembalikan redirect (302), pencarian tidak dilakukan. |
| Trademark Kanada | Belum dijalankan. |

Semua cek di atas adalah penyaringan awal, bukan pembersihan hukum.
**Disarankan memakai pengacara trademark untuk pencarian resmi sebelum
mengeluarkan uang untuk nama ini.**

## Palet

Palet Neo-Bento dari `replica/design/tokens.json` **dipertahankan apa adanya**,
karena sudah orisinal dan bukan hasil ukur dari brand original (tidak ada
screenshot original; README original tidak memuat nilai hex warna brand):

- bg `#fffbf2`, surface `#ffffff`, border `#14171c`, accent `#2f5bea`
  (placeholder netral), on-accent `#ffffff`, text `#14171c`,
  text-muted `#5b6470`, danger `#c62f2f`, success `#1f7a4d`,
  warning `#7a4d00`, border-input `#6b7280`.
- Warna brand original: **tidak diketahui** (tidak dipublikasikan di README,
  tidak ada screenshot). Karena itu daftar `colors` di `brand.json` kosong
  dan sweep warna original tidak dapat dijalankan — dicatat, bukan dikarang.
- Cek kontras WCAG: `python3 ~/workspace/custom-skills/replica_design/scripts/contrast.py replica/design/tokens.json` — **14 pasang, 0 gagal AA**
  (dijalankan ulang 2026-12-10, hasil sama dengan design).
- Token tidak berubah, jadi `tokens.json` dan `tokens.css` tidak diubah
  nilainya (hanya komentar header yang menyebut nama baru).

## Logo brief

- Ide logo (1 baris): tiga lapis kartu bertumpuk dengan sudut tegas gaya
  Neo-Bento, lapis paling atas sedikit bergeser, melambangkan tiap akun
  lapisannya sendiri.
- Jenis mark: simbol plus wordmark "AkunLapis".
- Syarat: terbaca di 16px (favicon) dan 1024px (app icon).
- Deliverable: SVG, app icon 1024x1024 tanpa transparansi, favicon, dan
  gambar sosial 1200x630. **Belum dibuat** — brief ini saja yang diserahkan.
- Larangan: logo tidak boleh menyerupai mark original dalam bentuk, pasangan
  warna, dan bentuk huruf. Logo original tidak pernah terlihat (tidak ada
  screenshot di repo), jadi perbandingan berdampingan tidak dapat dilakukan —
  dicatat, bukan diklaim sudah dibandingkan.

## Voice

Tiga kata: **Jujur, Ringkas, Tenang.**

| Kata | Artinya | Bukan artinya |
| --- | --- | --- |
| Jujur | Angka dan status hanya dari data nyata; batasan dinyatakan apa adanya | Bukan polos tanpa empati; bukan menakut-nakuti pengguna dengan jargon |
| Ringkas | Satu kalimat, langsung ke tindakan yang bisa dilakukan | Bukan singkat sampai membingungkan; bukan menghilangkan info penting |
| Tenang | Nada datar dan menenangkan, tanpa huruf besar berteriak atau emoji | Bukan dingin; bukan formal kaku |

### 5 pasangan do / don't

1. DO: tulis status dari data nyata ("Kuota Weekly 40%, reset 15 Des").
   DON'T: jangan tampilkan angka yang tidak ada sumbernya.
2. DO: beri tahu pengguna apa yang bisa dilakukan selanjutnya ("Isi kuota
   dari situs kerja, lalu simpan").
   DON'T: jangan hanya berkata "gagal" tanpa jalan keluar.
3. DO: pakai kata sehari-hari Bahasa Indonesia ("Tambah akun", "Sesi
   kedaluwarsa").
   DON'T: jangan pakai jargon teknis ("isolasi profil", "LRU eviction")
   di permukaan pengguna.
4. DO: akui batasan dengan tenang ("Di web, sesi dipisah di browser ini,
   bukan seperti WebView Android").
   DON'T: jangan menutupi batasan dengan kata "otomatis" bila sebenarnya
   manual.
5. DO: konfirmasi tindakan yang tidak bisa dibatalkan sebelum dijalankan.
   DON'T: jangan menghapus apa pun diam-diam.

### 10 string ditulis ulang dalam voice baru

String lama (dari `app/index.html` dan `app/app.js`) → string baru.
**Catatan penerapan:** string baru ini adalah copy yang disetujui di brand.md.
String ini BELUM diterapkan ke `app/` pada langkah ini, karena beberapa
string diikat oleh selector test Playwright ("Tambah akun pertama",
"Belum ada akun", dan nama tombol sheet). Menerapkannya adalah pekerjaan
build berikutnya: ubah string di `app/`, perbarui selector di `e2e/`, lalu
jalankan ulang 63 test Playwright.

| # | Konteks | Lama | Baru (voice AkunLapis) |
| --- | --- | --- | --- |
| 1 | State kosong Akun | "Belum ada akun" + "Aplikasi mulai kosong. Tambah akun pertama Anda untuk mulai memakai Multi Akun." | "Belum ada akun di sini." + "Tambah akun pertama Anda. Datanya tersimpan di browser ini saja." |
| 2 | Tombol utama | "Tambah akun" | "Tambah akun" (tetap — sudah ringkas dan jelas) |
| 3 | Judul sheet | "Tambah akun" / "Ganti nama akun" | "Tambah akun" / "Ganti nama akun" (tetap) |
| 4 | Error duplikat | "Nama akun sudah dipakai." | "Nama itu sudah dipakai. Coba nama lain." |
| 5 | Error wajib isi | "Nama akun wajib diisi." | "Isi dulu nama akunnya." |
| 6 | Sync kuota berhasil | "Kuota disinkronkan dari input Anda." | "Kuota tersimpan dari angka yang Anda isi." |
| 7 | Sync kuota tanpa input | "Isi kuota dari situs kerja dulu." | "Isi dulu angka kuota dari situs kerja, baru simpan." |
| 8 | Sesi kedaluwarsa | "Sesi kedaluwarsa. Reset sesi dulu." | "Sesi akun ini sudah kedaluwarsa. Reset sesi, lalu login lagi." |
| 9 | Konfirmasi hapus | "Hapus akun X? Tindakan ini tidak bisa dibatalkan." | "Hapus akun X? Akun, sesi, tugas, dan catatannya ikut terhapus dan tidak bisa dikembalikan." |
| 10 | Upload terlalu besar | "File lebih dari 10 MB." | "File ini lebih dari 10 MB. Pilih file yang lebih kecil." |

## Sweep

Perintah: `python3 ~/workspace/custom-skills/replica_brand/scripts/sweep.py
~/workspace/projects/replica-muse-multi --config replica/brand.json`
(dijalankan dari root proyek; folder `replica/` dilewati oleh sweep secara
default, karena di situlah nama original memang boleh disebut sebagai
dokumentasi perencanaan).

Hasil: **1 temuan yang disengaja, sisanya bersih.**

- Temuan: `app/app.js:10` — `EXTERNAL_SITE_URL = 'https://muse.ai'`.
  Ini adalah satu-satunya referensi ke domain situs kerja di codebase, dan
  disengaja: tombol "buka situs kerja" membuka situs kerja di tab baru.
  Sudah didokumentasikan di `replica/build-log.md` ("Satu-satunya referensi
  ke domain target adalah satu tautan keluar di app.js"). Ini tautan
  fungsional keluar, bukan sisa branding original — tidak ada nama, logo,
  atau copy original di permukaan pengguna.
- Selain temuan itu, tidak ada "Muse Multi", "com.museai.container", atau
  nama original lain di `app/`, `e2e/`, atau file single-file hasil regenerasi.
  Satu temuan awal lainnya — nama paket `"replica-muse-multi"` di
  `package.json` — sudah diperbaiki menjadi `"akunlapis"` (dan di
  `package-lock.json`, yang memang dilewati sweep), lalu sweep dijalankan
  ulang dan temuan itu hilang.
- Karena temuan itu disengaja dan didokumentasikan, sweep TIDAK dinyatakan
  bersih penuh — dilaporkan apa adanya di sini, bukan disembunyikan dengan
  menghapus domain dari `brand.json`.
