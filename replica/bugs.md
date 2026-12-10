# Bug clone Multi Akun

Semua bug di bawah ini direproduksi lewat Playwright (Chromium headless,
viewport 1280x720, locale id-ID, timezone Asia/Jakarta) atau lewat smoke
test Node. Dugaan yang belum direproduksi TIDAK ada di file ini; daftarnya
ada di `replica/test-plan.md` bagian "Dugaan yang belum direproduksi".

Build yang diuji: `app/app.js` setelah backend (localStorage `multi-akun-v1`,
mulai kosong, tanpa seed). Tidak ada commit git; status perbaikan merujuk
pada perubahan file di `app/app.js`.

### BUG-001: quick-bar setelah deep-link notifikasi membuka workspace akun yang salah

- Severity: S2
- Flow / case: F04-H2 (reproduksi di `e2e/x-cross.spec.ts`, test BUG-001)
- Screen: S05 Workspace WebView
- Build: app.js sebelum perbaikan 2026-12-10 02:00 WIB. Browser / device: Chromium headless 159, 1280x720

Steps
1. Tambah Akun A, lalu tambah dan aktifkan Akun B.
2. Buka workspace Akun A lewat deep-link notifikasi (`#/workspace/<id Akun A>`).
3. Klik quick-bar "Search".

Expected: area kerja menampilkan "Area kerja — Search" untuk Akun A.
Actual: workspace beralih ke Akun B (akun aktif lama); judul menjadi
"Workspace — Akun B". Upload staging juga ikut memakai akun aktif lama.
Evidence: test `x-cross BUG-001` gagal sebelum perbaikan, lulus setelahnya.
Suspected cause: handler klik notifikasi hanya mengubah `location.hash`
tanpa memanggil `activateAccount`, jadi `state.activeAccountId` tetap
menunjuk akun lama dan quick-bar me-render workspace akun aktif itu.
Status: fixed. `route()` cabang workspace kini memanggil
`activateAccount(parts[1])` di dalam try/catch sebelum `renderWorkspace`,
supaya akun kedaluwarsa/tidak ditemukan tetap menampilkan kotak error-nya.

### BUG-002: halaman Akun yang sudah berisi akun tidak punya tombol "Tambah akun"

- Severity: S3
- Flow / case: F01-H1 (akun kedua), F02
- Screen: S01 Akun
- Build: app.js sebelum perbaikan 2026-12-10 02:00 WIB. Browser / device: Chromium headless 159, 1280x720

Steps
1. Tambah Akun A.
2. Lihat halaman Akun.

Expected: ada tombol "Tambah akun" untuk menambah akun kedua.
Actual: tombol "Tambah akun pertama" hilang setelah akun pertama dibuat,
dan tidak ada tombol tambah lain di halaman Akun. Akun kedua hanya bisa
ditambah lewat panel switcher di workspace.
Evidence: helper `createSecondAccountViaSwitcher` harus memakai jalur
switcher karena tombol di halaman Akun tidak ada; test F02-H1 dan X-H1
memakai jalur itu.
Status: fixed. `renderAccounts` kini menampilkan tombol "Tambah akun"
(`data-open-sheet="1"`) di atas grid saat daftar akun tidak kosong.

### BUG-003: pesan error validasi JS aplikasi tidak pernah muncul

- Severity: S4
- Flow / case: F01-E1, F01-E2, F03-E1, F03-E2, F03-N3, F05-E1, F06-N2
- Screen: S02 Tambah Akun, S03 Monitor, S05 Workspace
- Build: app.js sebelum perbaikan 2026-12-10 01:55 WIB. Browser / device: Chromium headless 159, 1280x720

Steps
1. Buka sheet tambah akun, kosongkan nama, klik "Simpan akun".
2. Atau buka sheet sync kuota, isi Weekly 101, klik "Simpan kuota".

Expected: pesan error aplikasi muncul ("Nama akun wajib diisi.",
"Kuota Weekly harus bilangan bulat 0 sampai 100.").
Actual: tidak ada pesan sama sekali; validasi native HTML5 (`required`,
`min="0"`, `max="100"`) memblokir submit sebelum handler JS jalan.
Evidence: test F01-E1 dkk. gagal (error text tidak ditemukan) sebelum
perbaikan, lulus setelahnya.
Status: fixed. Atribut `required` dihapus dari input nama akun dan judul
tugas; `min`/`max`/`required` dihapus dari input kuota di `renderMonitor`,
supaya validasi JS aplikasi yang jalan dan pesannya tampil.

### BUG-004: klik pertama switcher setelah workspace di-render ulang tidak membuka panel

- Severity: S3
- Flow / case: F02-H1, F05-E5, X-H1
- Screen: S05 Workspace WebView
- Build: app.js sebelum perbaikan 2026-12-10 02:00 WIB. Browser / device: Chromium headless 159, 1280x720

Steps
1. Buka workspace Akun A, klik toggle switcher (panel terbuka).
2. Tambah Akun B lewat panel; aplikasi me-render ulang workspace Akun A.
3. Klik toggle switcher lagi.

Expected: panel terbuka.
Actual: panel tetap tertutup; klik pertama tidak berpengaruh, klik kedua
baru membuka. `state.switcherOpen` masih `true` dari switcher lama yang
sudah dihapus, sementara switcher baru dibuat dengan panel tertutup.
Evidence: debug Playwright: `panel.hidden` tetap `true` setelah klik
kedua pada toggle (reproduksi `dbg3.mjs`, 2026-12-10 02:00 WIB);
test F02-H1 timeout 30 detik sebelum perbaikan, lulus setelahnya.
Suspected cause: `initSwitcher` membuat switcher baru tanpa mereset
`state.switcherOpen`.
Status: fixed. `initSwitcher` kini mengatur `state.switcherOpen = false`
di awal pembuatan switcher baru.

### BUG-005: posisi switcher tersimpan sebagai kiri/atas membuat panel meluber ke bawah viewport

- Severity: S3
- Flow / case: F02-H1, F05-E5, X-H1
- Screen: S05 Workspace WebView
- Build: app.js sebelum perbaikan 2026-12-10 02:03 WIB. Browser / device: Chromium headless 159, 1280x720

Steps
1. Tambah Akun A, B, C (tiga akun) lewat switcher.
2. Buka workspace, klik toggle switcher untuk membuka panel.

Expected: semua tombol panel, termasuk "Tambah akun" di paling bawah,
bisa diklik.
Actual: tombol "Tambah akun" berada di luar viewport (y 746-782 pada
viewport 720px) dan tidak bisa diklik; Playwright timeout 30 detik.
Dengan 4 akun, tombol paling bawah sepenuhnya tidak terlihat.
Evidence: debug Playwright `dbg5.mjs`: setelah klik toggle pertama,
`switcherPos` tersimpan `{x: 1218, y: 580}` (offset kiri/atas switcher
tertutup); saat switcher dibuat ulang, `top: 580px` dipakai sehingga
panel yang terbuka tumbuh ke bawah, bukan ke atas. Test X-H1 dan F05-E5
timeout sebelum perbaikan.
Suspected cause: handler `pointerup` toggle menyimpan posisi setiap
klik (bukan hanya saat drag) sebagai `offsetLeft`/`offsetTop`, dan
`initSwitcher` memulihkannya sebagai `left`/`top`, menggantikan
jangkar `right`/`bottom` bawaan.
Status: fixed. `switcherPos` kini disimpan sebagai jarak dari tepi
kanan/bawah viewport (`{right, bottom}` dari `getBoundingClientRect`),
dipulihkan sebagai `right`/`bottom`, dan data lama `{x, y}` diabaikan
saat load. Panel selalu tumbuh ke atas dari tepi bawah switcher.

### BUG-006: switcher melayang di luar landmark, axe melaporkan pelanggaran "region"

- Severity: S4
- Flow / case: F02-E8 (axe scan)
- Screen: S05 Workspace WebView
- Build: app.js sebelum perbaikan 2026-12-10 02:00 WIB. Browser / device: Chromium headless 159, 1280x720

Steps
1. Buka workspace akun mana pun.
2. Jalankan axe scan pada halaman.

Expected: 0 pelanggaran axe.
Actual: 1 pelanggaran, aturan `region` ("Ensure all page content is
contained by landmarks"), node `#switcher-panel > h3` ("Ganti akun").
Evidence: test F02-E8 gagal sebelum perbaikan (axe melaporkan 39
pelanggaran, yang pertama aturan `region` pada node `#switcher-panel >
h3`); setelah perbaikan, axe scan lolos 0 pelanggaran.
Suspected cause: `initSwitcher` menambahkan switcher ke `document.body`,
di luar `<main>`.
Status: fixed. Switcher kini ditambahkan ke dalam `<main>`; posisi
`fixed` tetap relatif ke viewport karena `<main>` tidak punya transform.

## Ringkasan

| ID | Severity | Status |
|----|----------|--------|
| BUG-001 | S2 | fixed |
| BUG-002 | S3 | fixed |
| BUG-003 | S4 | fixed |
| BUG-004 | S3 | fixed |
| BUG-005 | S3 | fixed |
| BUG-006 | S4 | fixed |

S1: 0. S2: 1 (sudah diperbaiki). S3: 3 (sudah diperbaiki). S4: 2 (sudah
diperbaiki). Tidak ada bug S1 atau S2 yang masih terbuka.
