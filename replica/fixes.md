# Fixes — apa yang diperbaiki AkunLapis, dan positioning

Tanggal: 2026-12-10
Sumber bukti utama: `replica/diff.md` (parity 72,0/100, terverifikasi dengan
`parity.py` dan 63 test Playwright lulus, 0 bug S1/S2 terbuka) dan `replica/recon.md`.
Sumber review pengguna target: **0 review** (lihat `replica/feedback.md`).
Karena itu semua daftar di bawah ini TIDAK berasal dari review, dan setiap item
dinyatakan sumbernya sebagai diff/recon, bukan sebagai keluhan reviewer.

## 1. Yang dibenci pengguna — TIDAK ADA BUKTI

Tidak ada review pengguna target yang ditemukan (n = 0, 0 sumber). Daftar ini
kosong secara jujur. Tidak ada satu pun item di bawah ini yang boleh dibaca
sebagai "pengguna membenci X".

- (kosong — tidak ada review yang dibaca)

## 2. Yang hilang — dari diff.md, bukan dari permintaan pengguna

Fitur yang diminta/dibutuhkan menurut perbandingan parity terhadap target
(21 fitur dinilai, 3 skip). Status clone saat ini di prototipe web:

| # | Fitur yang hilang / baru partial | Status clone | Bukti |
| --- | --- | --- | --- |
| 1 | Isolasi sesi multi-profil per akun (cookie/storage terisolasi) | partial | diff.md, must-have #1 |
| 2 | Buka situs kerja di WebView workspace | partial | diff.md, must-have #2 |
| 3 | File chooser upload di WebView | partial | diff.md, must-have #3 |
| 4 | DownloadManager untuk unduhan | partial | diff.md, must-have #4 |
| 5 | Penanganan tombol Back di WebView | partial | diff.md, must-have #5 |
| 6 | Sync kuota otomatis | partial (sync manual) | diff.md, should |
| 7 | Auto-detect nama akun dari title/Identity | partial (isi manual) | diff.md, should |
| 8 | Deteksi pesan masuk + notifikasi sistem | partial (notifikasi dalam aplikasi) | diff.md, should |
| 9 | Deteksi approvals tertunda + channel notifikasi | partial (badge dari notifikasi dalam aplikasi) | diff.md, should |
| 10 | Monitor telemetri lengkap (probe, versi WebView) | partial (hanya data nyata yang tersedia) | diff.md, should |
| 11 | Floating Quick-Bar memicu klik elemen web | partial (mengubah mode simulasi) | diff.md, could |
| 12 | Optimasi release R8 | no (tidak berlaku di web) | diff.md, could |

## 3. Yang belum terselesaikan — pekerjaan / pengguna yang diabaikan

| # | Pekerjaan yang belum terselesaikan | Bukti |
| --- | --- | --- |
| 1 | Pengguna banyak akun yang sesi antar-akunnya saling bocor saat login-logout berulang — pekerjaan "ganti akun tanpa login ulang dan tanpa sesi tertukar" belum terselesaikan penuh di web (isolasi hanya di localStorage, bukan cookie/storage terisolasi) | diff.md must-have #1; konteks kategori: liputan Stacking (stringers.io) menyebut sesi yang saling bocor sebagai rasa sakit kategori — konteks, bukan review target |
| 2 | Pengguna yang tidak tahu akun mana yang masih punya kuota — pekerjaan "lihat kuota semua akun dalam satu layar" baru setengah jalan di web (sync manual, tanpa probe) | diff.md should #2; konteks kategori: dashboard kuota adalah fitur inti alat sejenis |
| 3 | Pengguna yang melewatkan pesan/approval karena tidak ada notifikasi sistem — pekerjaan "diberi tahu lalu langsung buka akun terkait" belum terselesaikan di web (notifikasi hanya di dalam aplikasi) | diff.md should #3; recon F04 |
| 4 | Pengguna yang butuh upload/unduh di dalam workspace — pekerjaan "kirim dan ambil file tanpa keluar dari workspace" baru staging metadata maks 10 MB | diff.md must-have #3 dan #4 |

Semua item di atas ditandai **thin** sebagai bukti review (n = 0); kekuatan
buktinya berasal dari diff yang terverifikasi, bukan dari suara pengguna.

## Fix plan (5–8 perbaikan, berdasarkan bukti diff × kemudahan)

| # | Perbaikan | Ukuran | Skill | Bukti |
| --- | --- | --- | --- | --- |
| 1 | Jujur soal batas web di semua permukaan: label prototipe, sync manual, dan "tidak berlaku di web" dipertahankan — jangan pernah menampilkan angka kuota/telemetri yang dikarang | S | replica_build | diff.md; backend.md (angka palsu sudah dihapus) |
| 2 | Notifikasi dalam aplikasi yang bisa ditindak: setiap notifikasi membuka workspace akun terkait (sudah diperbaiki BUG-001), dan badge unread/approval dihitung dari notifikasi yang belum dibaca | S | replica_build | diff.md; bugs.md BUG-001 |
| 3 | Monitor yang hanya menampilkan data nyata: heap hanya bila performance.memory ada, RAM hanya bila navigator.deviceMemory ada, probe dinyatakan "tidak dijalankan" | S | replica_build | diff.md; backend.md |
| 4 | Rebrand total ke AkunLapis (nama, voice, string) agar tidak ada sisa nama/branding original di permukaan pengguna | M | replica_brand | brand.md |
| 5 | Landing + pricing jujur: tanpa testimoni, jumlah pengguna, atau rating yang difabrikasi; bagian bukti dibiarkan kosong | S | replica_launch | launch/landing.md; feedback.md (n = 0) |
| 6 | Persiapan Android native sebagai satu-satunya jalan menutup 5 must-have partial (isolasi profil WebView, workspace WebView asli, file chooser, DownloadManager, Back WebView) | L | (di luar langkah ini — TIDAK dikerjakan di sini) | diff.md "Lima hal teratas" #1 |
| 7 | Sync kuota best-effort dengan fallback manual yang jelas, tanpa mengklaim endpoint privat situs kerja sebagai API resmi | M | replica_backend | architecture.md; diff.md |
| 8 | Auto-detect nama akun dengan fallback edit manual, dan status "nama terdeteksi belum diisi" yang jujur bila tidak ada data | S | replica_build | diff.md should |

Tidak ada baris fitur baru yang ditambahkan ke `features.csv` dari langkah ini:
tidak ada bukti review yang membenarkan baris baru, dan semua perbaikan di atas
sudah tercakup oleh baris yang ada atau adalah pekerjaan rebrand/launch.

Keluhan harga/penagihan: tidak ada (n = 0 review; target gratis di GitHub).
Diserahkan ke replica_launch — lihat `replica/launch/pricing.md`.

## Positioning — 3 opsi

Bukti tiap opsi: **0 review, 0 sumber**. Semua opsi berakar pada temuan diff
yang terverifikasi dan core loop recon, bukan pada tema review. Ditandai thin.

### Opsi A — "Satu layar, semua akun terlihat" (DIREKOMENDASIKAN)

- Siapa pengguna: orang dengan banyak akun di satu situs kerja yang harus
  berganti akun berkali-kali sehari.
- Apa yang dibenci: tidak ada bukti review; yang terverifikasi hilang adalah
  visibilitas kuota dan status semua akun dalam satu tempat (diff.md: monitor
  66,7, sync kuota partial, 5 must-have partial).
- Apa yang dilakukan AkunLapis sebagai gantinya: daftar akun dengan filter,
  bar kuota Weekly dan Additional per akun, pill status sesi, dan ringkasan
  Ops — semuanya dari data nyata yang dimasukkan atau dicatat pengguna, tanpa
  angka yang dikarang.
- Bukti: diff.md (area accounts 89,1 — area terkuat; monitor 66,7).

### Opsi B — "Ganti akun tanpa login ulang, tanpa sesi tertukar"

- Siapa pengguna: pengguna yang akunnya saling menimpa saat login-logout
  berulang.
- Apa yang dibenci: tidak ada bukti review; yang terverifikasi belum selesai
  adalah isolasi sesi multi-profil (diff.md must-have #1, partial di web).
- Apa yang dilakukan AkunLapis sebagai gantinya: profil terpisah per akun,
  switcher mengambang yang bisa diseret dan menyimpan posisi, LRU cap 3 sesi
  warm, reset sesi per akun.
- Bukti: diff.md (accounts 89,1; isolasi partial). Kelemahan opsi ini: janji
  isolasi penuh belum bisa ditepati di web — hanya di Android native.

### Opsi C — "Tidak ada angka yang dikarang"

- Siapa pengguna: pengguna yang sudah lelah dengan alat yang menampilkan
  kuota/telemetri palsu atau "sync" yang sebenarnya tidak terjadi.
- Apa yang dibenci: tidak ada bukti review; yang terverifikasi adalah
  prototipe ini sengaja menolak angka palsu (backend.md: angka heap/RAM/
  WebView/probe yang dikarang sudah dihapus).
- Apa yang dilakukan AkunLapis sebagai gantinya: sync kuota manual dari
  input pengguna dengan stempel waktu nyata, monitor hanya dari data nyata,
  dan setiap batasan dinyatakan apa adanya.
- Bukti: backend.md; diff.md. Kelemahan opsi ini: kejujuran adalah nilai,
  bukan fitur — sulit menjadi headline sendirian.

**Rekomendasi: Opsi A.** Paling dekat dengan area terkuat clone (accounts
89,1), tidak menjanjikan isolasi penuh yang belum bisa ditepati di web
(kelemahan Opsi B), dan paling mudah dibuktikan dari layar yang sudah ada.
Opsi C dipakai sebagai nilai pendukung di voice dan FAQ, bukan headline.
