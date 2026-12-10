# Diff: clone Multi Akun vs Muse Multi (2026-12-10)

Tanggal: 2026-12-10
Metode: skill replica_diff. Skor fitur dari `python3 ~/workspace/custom-skills/replica_diff/scripts/parity.py replica/features.csv`.
Status bug: 0 bug S1/S2 terbuka (test-plan.md: 63 case Playwright lulus, 6 bug ditemukan dan semua diperbaiki, rincian di bugs.md).

## Skor parity

Skor fitur total: **72,0 / 100**. Dihitung dari 21 fitur (3 baris skip tidak dinilai).
Bobot tool: must 3, should 2, could 1. Yes dihitung 1, partial 0,5, no 0.

| Priority | Skor | Rincian |
| --- | --- | --- |
| must | 79,2% (28,5 / 36) | yes 7, partial 5, no 0 dari 12 |
| should | 50,0% (5,0 / 10) | yes 0, partial 5, no 0 dari 5 |
| could | 62,5% (2,5 / 4) | yes 2, partial 1, no 1 dari 4 |
| **Total** | **72,0% (36,0 / 50)** | yes 9, partial 11, no 1 dari 21 yang dinilai |

Skor per area (dari parity.py, terlemah dulu):

| Area | Skor | Fitur |
| --- | --- | --- |
| build | 0,0 | 1 |
| notifications | 50,0 | 2 |
| workspace | 59,4 | 6 |
| monitor | 66,7 | 4 |
| accounts | 89,1 | 8 |

## Must-have yang belum selesai (5, semua partial, tidak ada yang no)

1. Isolasi sesi multi-profil per akun (accounts, must, partial). Data tiap akun dipisah di localStorage, tapi cookie dan storage tidak terisolasi seperti WebView Android.
2. Buka muse.ai di WebView workspace (workspace, must, partial). Workspace hanya area simulasi dengan catatan dan tugas per akun plus tautan keluar ke situs kerja di tab baru, tanpa iframe.
3. File chooser upload di WebView (workspace, must, partial). Staging lokal maks 10 MB dengan allowlist tipe, hanya metadata yang disimpan.
4. DownloadManager untuk unduhan (workspace, must, partial). Daftar staging di workspace, bukan DownloadManager Android.
5. Penanganan tombol Back di WebView (workspace, must, partial). Tombol Kembali memakai history.back, bukan Back WebView.

Must-have yang sudah yes (7): tambah akun, rename akun, reset sesi akun, hapus akun, daftar akun dengan filter, indikator Cookie Tersimpan dan RAM Aktif, floating account switcher draggable dengan posisi tersimpan.

## Fitur partial lain (7)

- should: auto-detect nama akun (nama terdeteksi diisi manual, iframe lintas origin tidak bisa membaca title), monitor telemetri (hanya data nyata yang tersedia, probe tidak dijalankan, WebView tidak berlaku di web, grafik dari aksi nyata), sync kuota otomatis (sync manual dari input user, tanpa endpoint privat), deteksi pesan masuk dan notifikasi Android (notifikasi hanya dari aksi nyata di aplikasi, Notification API browser opsional), deteksi approvals tertunda (badge dari notifikasi approval belum dibaca, tanpa channel Android).
- could: floating Quick-Bar (chip mengubah area kerja, bukan klik DOM).
- could no (1): optimasi release R8 (tidak berlaku di prototipe web statis tanpa build step).

## Fitur yang sengaja di-skip (tidak dinilai)

- muse.ai web app itu sendiri, Server Action fetchSubscriptionAction dan /api/session milik muse.ai, nama/logo/branding Muse dan muse.ai. Ketiganya di luar scope clone, sesuai recon.md.

## Perbandingan layout (imgdiff)

**Tidak bisa dijalankan terhadap aplikasi asli.** Folder `replica/screens/` kosong, tidak ada screenshot referensi aplikasi asli di repo maupun di proyek, dan tidak ada folder `replica/clone-screens/` berisi screenshot clone. Recon.md sendiri mencatat layar asli hanya diinferensi dari deskripsi README, bukan dari observasi langsung. Karena itu saya tidak mengarang screenshot asli dan tidak menjalankan imgdiff.py terhadap original, karena hasilnya akan palsu.

Yang bisa dicek dari test-plan.md: layout clone diuji Playwright di viewport desktop 1440x900 dan mobile 390x844, termasuk case lebar mobile per flow (F01-E9, F02-E7, F03-E9, F04-E6, F05-E9, F06-E8), dan semua lulus tanpa overflow horizontal. Itu bukti layout clone konsisten antar viewport, bukan skor imgdiff terhadap original.

Agar imgdiff bisa dijalankan, yang dibutuhkan: screenshot aplikasi asli tiap layar kunci pada viewport dan state yang sama, disimpan di `replica/screens/`, plus screenshot clone di `replica/clone-screens/`. Sampai itu ada, skor layout tidak ada.

## Perbandingan perilaku per flow

Jumlah klik happy path di recon (perkiraan dari deskripsi README, bukan pengukuran di aplikasi asli) dibandingkan dengan clone yang diuji Playwright:

| Flow | Asli (recon) | Clone (diuji) | Penilaian |
| --- | --- | --- | --- |
| F01 tambah akun | 3 klik | 3 klik (tambah, simpan, buka workspace) | sama |
| F02 ganti akun | 2 klik | 2 klik (switcher, pilih akun) | sama |
| F03 pantau kuota | 2 klik | 2 klik (Monitor, sync) | sama |
| F04 notifikasi | 1 klik | 1 klik (buka akun terkait) | sama |
| F05 kelola akun | 2 klik | 2 klik (aksi, konfirmasi) | sama |
| F06 upload/unduh | 2 klik | 2 klik (pilih file, staging) | sama, tapi hasil berbeda (staging, bukan unduhan nyata) |

Perbedaan perilaku yang tercatat: data clone persisten antar kunjungan lewat localStorage (X-H2 lulus), tidak ada email yang tiba di clone (tidak ada backend email), dan tidak ada pemanggilan ke server asli (X-N1 lulus, 0 request ke domain situs kerja). Semua perbedaan ini sesuai batasan prototipe web yang dicatat architect, bukan regresi.

## Keputusan ship

**Belum bisa ship.** Alasan, sesuai aturan skill replica_diff:

- Ada 5 must-have yang belum selesai (semua partial), dan aturan skill menyatakan clone belum bisa ship bila ada must-have yang hilang.
- Skor fitur 72,0, di bawah ambang ship 80.
- Yang sudah memenuhi syarat ship: tidak ada bug S1 atau S2 yang terbuka (0 terbuka, 6 sudah diperbaiki).

Verdict "lebih baik dari aplikasi asli" tidak berlaku: clone belum bisa ship dan langkah replica_entrepreneur (perbaikan dari review pengguna asli) belum dijalankan.

## Perubahan features.csv

Tidak ada perubahan status clone berdasarkan diff ini. Semua status partial sudah benar dan sudah dijelaskan alasannya di kolom notes; tidak ada fitur yang saya naikkan ke yes atau turunkan ke no. CSV tetap valid 6 kolom, 24 baris.

## Lima hal teratas yang perlu dibangun berikutnya (urutan bangun)

1. Target Android native (Kotlin + WebView) — satu-satunya cara menutup 5 must-have partial sekaligus: isolasi cookie/storage per profil, workspace WebView asli, DownloadManager, Back WebView, dan auto-detect nama dari document.title.
2. Upload dan unduh nyata di workspace native, menggantikan staging metadata.
3. Telemetri nyata di native (heap JVM, RAM perangkat, versi WebView) plus probe status/latensi muse.ai.
4. Channel notifikasi Android (Pesan Masuk dan Persetujuan) dengan deep-link, menggantikan daftar notifikasi di dalam aplikasi.
5. Sync kuota best-effort di native dengan fallback manual, tanpa mengklaim endpoint privat muse.ai sebagai API resmi.

Langkah berikut menurut skill: kembali ke replica_build untuk menutup kekurangan di atas, setelah diputuskan apakah target berikutnya tetap prototipe web atau pindah ke Android native.
