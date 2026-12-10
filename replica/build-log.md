# Build log — prototipe web Multi Akun

Nama prototipe: Multi Akun (netral, bukan nama target). Tanggal: 2026-12-10. Stack: HTML + CSS + JS vanilla, tanpa build step, dibuka langsung dari file.

| ID | Layar | Tanggal | Status | Kekurangan | Lebih sulit dari perkiraan |
| --- | --- | --- | --- | --- | --- |
| S01 | Akun | 2026-12-10 | selesai | Filter hanya status, belum ada pencarian | Tidak, kartu akun dan kuota langsung jadi dari token |
| S02 | Tambah Akun | 2026-12-10 | selesai | Nama terdeteksi diisi manual, tidak auto-detect | Tidak, validasi duplikat sederhana |
| S03 | Monitor | 2026-12-10 | selesai | Probe hanya simulasi, polling 60 detik belum diimplementasikan | Tidak, grafik 7 hari sederhana dari div |
| S04 | Sesi | 2026-12-10 | selesai | LRU hanya di state memori, hilang saat refresh | Ya, LRU cap 3 butuh penataan ulang urutan sesi |
| S05 | Workspace WebView | 2026-12-10 | sebagian | Bukan embed WebView, hanya area simulasi dan tautan keluar ke situs kerja di tab baru | Ya, isolasi cookie per profil tidak bisa direplikasi di web dan quick-bar hanya mengubah mode simulasi |
| S06 | Notifikasi | 2026-12-10 | sebagian | Daftar di dalam aplikasi, bukan notifikasi sistem Android, izin browser opsional | Tidak, deep-link ke workspace akun terkait langsung jalan |

Catatan jujur: S05 sebagian karena batasan web yang dicatat architect. Tidak ada iframe, fetch, atau pemanggilan ke situs target. Satu-satunya referensi ke domain target adalah satu tautan keluar di app.js untuk tombol buka situs kerja di tab baru. Token di tokens.css disalin verbatim dari replica/design, termasuk komentar headernya.

Verifikasi: node --check app.js lolos. Smoke test lapisan data di node lolos semua: seed 3 akun, tambah akun, nama duplikat ditolak, nama kosong ditolak, rename, ganti akun, LRU cap 3 mengeluarkan sesi tertua, akun expired tidak bisa diaktifkan, sync akun expired gagal, sync berhasil update lastSyncAt, hapus akun dan sesi ikut hilang, reset sesi, deep-link notifikasi, upload di atas 10 MB ditolak, staging tersimpan. Uji browser visual tidak dilakukan karena tidak ada browser tool di subagent ini.
