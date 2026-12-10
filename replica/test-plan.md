# Test plan: Multi Akun (clone Muse Multi)

Build: app/ di ~/workspace/projects/replica-muse-multi/app/, app.js 1086 baris, lapisan data localStorage key `multi-akun-v1`
Date: 2026-12-10
Env: lokal, dev server `python3 -m http.server` di folder app/, browser Chromium Playwright, viewport desktop 1440x900 dan mobile 390x844, locale id-ID
Seed: aplikasi mulai KOSONG. Setiap spec Playwright mengosongkan localStorage sebelum tiap test (`localStorage.clear()` lalu reload). Tidak ada data contoh otomatis. Tidak ada pemanggilan ke server aplikasi asli, tidak ada iframe, tidak ada fetch ke domain target.

## Cara baca nomor case

F01-H1 = flow F01, happy path, nomor 1. F01-E3 = flow F01, edge case, nomor 3. F01-N2 = flow F01, negative case, nomor 2.

## F01 — Tambah akun baru dan login muse.ai (S01 -> S02 -> S05)

| case | type | steps | expected | auto |
| --- | --- | --- | --- | --- |
| F01-H1 | happy | Buka #/akun, klik "Tambah akun pertama", isi Nama akun "Akun Kerja", klik "Simpan akun" | Kartu "Akun Kerja" tampil di daftar Akun, toast "Akun ... ditambah.", notifikasi "Akun ditambah" tercatat | e2e |
| F01-H2 | happy | Tambah akun, klik "Buka workspace" di kartunya | Workspace akun itu terbuka, pill "Status tidak diketahui" atau "Sesi aktif", tombol "Buka situs kerja di tab baru" ada | e2e |
| F01-H3 | happy | Tambah akun dengan Nama terdeteksi "Kiki" dan Status awal Aktif | Kartu menampilkan subtitle "Kiki", status Aktif | e2e |
| F01-E1 | edge: input kosong | Buka sheet, klik "Simpan akun" tanpa isi nama | Error "Nama akun wajib diisi.", sheet tetap terbuka, tidak ada akun baru | e2e |
| F01-E2 | edge: nama hanya spasi | Isi Nama akun "   ", simpan | Error "Nama akun wajib diisi.", tidak ada akun baru | e2e |
| F01-E3 | edge: nama sangat panjang | Isi Nama akun 61 karakter (lewat lapisan data, karena input HTML maxlength 60) | Error "Nama akun maksimal 60 karakter.", tidak ada akun baru | smoke |
| F01-E4 | edge: emoji dan aksen | Tambah akun "Akun Café ☕" | Akun tersimpan dan tampil persis, tidak ada karakter rusak atau HTML ter-render | e2e |
| F01-E5 | edge: klik ganda submit | Isi nama valid, klik "Simpan akun" dua kali cepat | Hanya satu akun dengan nama itu, tidak ada duplikat | e2e |
| F01-E6 | edge: refresh di tengah flow | Buka sheet tambah akun, isi nama, refresh halaman | Sheet tertutup, akun belum tersimpan (input sheet tidak persisten), daftar tetap kosong | e2e |
| F01-E7 | edge: tombol back di tengah flow | Buka sheet, tekan Escape | Sheet tertutup, kembali ke daftar Akun, tidak ada akun baru | e2e |
| F01-E8 | edge: keyboard saja | Tab ke tombol "Tambah akun pertama", Enter, Tab ke field Nama, ketik nama, Tab ke "Simpan akun", Enter | Akun dibuat tanpa mouse, fokus terlihat di tiap langkah | e2e |
| F01-E9 | edge: lebar mobile 390px | Ulang F01-H1 di viewport 390x844 | Sheet dan kartu muat di layar, tidak ada overflow horizontal, tombol simpan bisa diklik | e2e |
| F01-E10 | edge: label screen reader | Periksa sheet tambah akun | Field "Nama akun", "Nama terdeteksi (opsional)", "Status awal" punya label yang terbaca, tombol punya nama yang jelas, axe tidak ada pelanggaran | e2e |
| F01-N1 | negative: nama duplikat | Tambah "Akun Kerja", tambah lagi "akun kerja" (beda huruf besar kecil) | Error "Nama akun sudah dipakai.", akun kedua tidak dibuat | e2e |
| F01-N2 | negative: nama terdeteksi lebih dari 60 karakter | Isi Nama terdeteksi 61 karakter lewat lapisan data | Error "Nama terdeteksi maksimal 60 karakter.", akun tidak dibuat | smoke |
| F01-N3 | negative: data user kedua | Tambah akun, hapus akun itu, tambah akun dengan nama yang sama lagi | Akun baru berhasil dibuat (nama bekas yang dihapus boleh dipakai lagi) | e2e |

## F02 — Ganti akun (S05 -> S05)

| case | type | steps | expected | auto |
| --- | --- | --- | --- | --- |
| F02-H1 | happy | Tambah "Akun A" dan "Akun B", buka workspace A, klik tombol switcher (huruf awal akun), pilih "Akun B" | Workspace berganti ke Akun B, akun aktif berubah, sesi warm Akun B dibuat | e2e |
| F02-H2 | happy | Tambah 2 akun, di daftar Akun klik "Buka workspace" akun kedua | Workspace akun kedua terbuka langsung tanpa login ulang | e2e |
| F02-E1 | edge: dua tab sekaligus | Buka aplikasi di 2 tab, tambah akun di tab 1, reload tab 2 | Tab 2 menampilkan akun baru setelah reload (data dari localStorage yang sama) | manual |
| F02-E2 | edge: refresh di tengah workspace | Buka workspace akun, refresh halaman | Workspace akun yang sama terbuka lagi (hash #/workspace/id tetap), akun aktif tidak hilang | e2e |
| F02-E3 | edge: tombol back di tengah flow | Buka workspace akun, klik tombol "Kembali" | Kembali ke halaman sebelumnya di history browser | e2e |
| F02-E4 | edge: ganti akun ke akun kedaluwarsa | Tandai akun B kedaluwarsa, coba buka workspace B | Error "Sesi akun ini kedaluwarsa. Reset sesi dulu.", workspace B tidak terbuka, akun aktif tetap akun lama | e2e |
| F02-E5 | edge: posisi switcher tersimpan | Di workspace, seret tombol switcher ke posisi lain, refresh halaman | Posisi switcher tetap di posisi yang diseret (tersimpan di localStorage) | e2e |
| F02-E6 | edge: keyboard saja | Di workspace, Tab ke tombol switcher, Enter, Tab ke nama akun lain, Enter | Akun berganti tanpa mouse | e2e |
| F02-E7 | edge: lebar mobile 390px | Ulang F02-H1 di viewport 390x844 | Switcher dan panel ganti akun muat di layar dan bisa dipakai | e2e |
| F02-E8 | edge: label screen reader | Di workspace, periksa tombol switcher | Tombol punya aria-label "Ganti akun, akun aktif ..." dan aria-expanded berubah saat panel dibuka, axe tidak ada pelanggaran | e2e |
| F02-N1 | negative: akun tidak ada | Buka hash #/workspace/akun-yang-tidak-ada | Pesan "Akun tidak ditemukan." dan tombol "Kembali ke Akun" | e2e |
| F02-N2 | negative: switcher ke akun yang baru dihapus | Hapus akun B dari daftar, coba buka workspace B lewat hash lama | Pesan "Akun tidak ditemukan.", tidak crash | e2e |

## F03 — Pantau kuota dan status akun (S01 -> S03)

| case | type | steps | expected | auto |
| --- | --- | --- | --- | --- |
| F03-H1 | happy | Tambah akun, buka Monitor, klik "Sync kuota", isi Weekly 62, Token Tambahan 18, sisa 820, tanggal reset 2026-12-14, centang tidak kedaluwarsa, simpan | Bar kuota menampilkan 62% dan 18%, sisa 820 token, reset 14 Des 2026, Sync terakhir terisi waktu nyata saat menyimpan | e2e |
| F03-H2 | happy | Setelah sync, buka Monitor | Kartu Ringkasan Ops menampilkan jumlah sesi aktif, pesan belum dibaca, approval, dan akun kedaluwarsa sesuai data nyata | e2e |
| F03-H3 | happy | Lakukan beberapa aksi (tambah akun, sync), buka Monitor | Grafik aktivitas 7 hari menampilkan jumlah aksi nyata, hari tanpa aksi bernilai 0 | e2e |
| F03-E1 | edge: input kosong | Buka form sync, simpan tanpa isi persen | Error "Kuota Weekly wajib diisi.", kuota lama tidak berubah | e2e |
| F03-E2 | edge: persen di luar 0 sampai 100 | Isi Weekly 101 atau -5, simpan | Error "Kuota Weekly harus 0 sampai 100.", kuota tidak berubah | e2e |
| F03-E3 | edge: persen desimal | Isi Weekly 62.5, simpan | Error "Kuota Weekly harus bilangan bulat.", kuota tidak berubah | e2e |
| F03-E4 | edge: tanggal reset tidak valid | Isi tanggal reset tidak valid lewat lapisan data | Error "Tanggal reset tidak valid.", kuota tidak berubah | smoke |
| F03-E5 | edge: sync gagal tidak mengubah data setengah jalan | Isi Weekly valid 50 tapi Token Tambahan 999, simpan | Error tampil, Weekly tetap nilai lama (bukan 50), Token Tambahan tetap nilai lama | e2e |
| F03-E6 | edge: refresh di tengah flow | Buka form sync, isi angka, refresh halaman | Form tertutup, kuota belum tersimpan, nilai lama tetap | e2e |
| F03-E7 | edge: timezone | Sync dengan tanggal reset 2026-12-14, lihat tampilan tanggal di kartu akun dan Monitor | Tanggal reset tampil 14 Des 2026 di zona waktu Asia/Jakarta, bukan 13 Des | e2e |
| F03-E8 | edge: sesi kedaluwarsa | Tandai akun kedaluwarsa, coba sync kuota akun itu | Error "Sync kuota gagal. Sesi kedaluwarsa.", kuota tidak berubah | e2e |
| F03-E9 | edge: lebar mobile 390px | Ulang F03-H1 di viewport 390x844 | Form sync dan bar kuota muat di layar, tidak ada overflow horizontal | e2e |
| F03-E10 | edge: keyboard saja dan label screen reader | Tab melalui form sync hanya dengan keyboard | Semua field bisa diisi, label "Kuota Weekly, persen terpakai (0 sampai 100)" terbaca, bar kuota punya role progressbar, axe tidak ada pelanggaran | e2e |
| F03-N1 | negative: sync tanpa input | Panggil syncQuota tanpa input lewat lapisan data | Error "Isi kuota dari situs kerja dulu.", kuota tidak berubah | smoke |
| F03-N2 | negative: sync akun yang sudah dihapus | Hapus akun, panggil syncQuotaManual untuk id itu lewat lapisan data | Error "Akun tidak ditemukan." | smoke |
| F03-N3 | negative: sisa token negatif | Isi sisa Token Tambahan -1, simpan | Error "Sisa token harus angka 0 atau lebih.", kuota tidak berubah | e2e |

## F04 — Terima notifikasi pesan atau approval lalu buka akun terkait (S06 -> S05)

| case | type | steps | expected | auto |
| --- | --- | --- | --- | --- |
| F04-H1 | happy | Tambah akun "Akun Kerja" | Notifikasi "Akun ditambah" muncul di daftar Notifikasi dan di daftar Akun, badge nav Notifikasi menampilkan 1 | e2e |
| F04-H2 | happy | Dari daftar Notifikasi, klik "Buka akun terkait" | Workspace akun itu terbuka, notifikasi ditandai sudah dibaca, badge berkurang | e2e |
| F04-H3 | happy | Sync kuota sebuah akun | Notifikasi "Kuota disinkronkan" muncul untuk akun itu | e2e |
| F04-E1 | edge: tandai dibaca | Klik "Tandai dibaca" pada sebuah notifikasi | Notifikasi berubah jadi "Sudah dibaca", badge berkurang, notifikasi tetap ada di daftar | e2e |
| F04-E2 | edge: hapus notifikasi | Klik "Hapus" pada sebuah notifikasi | Notifikasi hilang dari daftar, badge berkurang, akun tetap ada | e2e |
| F04-E3 | edge: notifikasi approval | Tandai akun kedaluwarsa | Notifikasi tipe approval "Sesi kedaluwarsa" muncul, badge approval di kartu akun bertambah | e2e |
| F04-E4 | edge: refresh di tengah flow | Buat notifikasi, refresh halaman | Notifikasi tetap ada (persisten di localStorage) | e2e |
| F04-E5 | edge: data user kedua | Tambah akun A dan B, buat notifikasi di A, buka notifikasi B | Deep-link membuka workspace akun yang benar, bukan akun A | e2e |
| F04-E6 | edge: lebar mobile 390px | Ulang F04-H2 di viewport 390x844 | Tombol "Buka akun terkait" bisa diklik, daftar notifikasi muat di layar | e2e |
| F04-E7 | edge: keyboard saja dan label screen reader | Tab melalui daftar notifikasi hanya dengan keyboard | Semua tombol bisa dipakai, axe tidak ada pelanggaran | e2e |
| F04-N1 | negative: izin notifikasi ditolak | Klik "Minta izin notifikasi browser", tolak izin di browser | Aplikasi tetap jalan, daftar notifikasi di dalam aplikasi tetap berfungsi, tidak ada error | manual |
| F04-N2 | negative: buka notifikasi akun yang sudah dihapus | Hapus akun (notifikasinya ikut terhapus), coba buka notifikasi itu lewat data lama | Notifikasi sudah tidak ada di daftar, tidak ada deep-link yang rusak | e2e |
| F04-N3 | negative: notifikasi tidak ditemukan | Panggil openNotification untuk id yang tidak ada lewat lapisan data | Error "Notifikasi tidak ditemukan." | smoke |

## F05 — Kelola akun (S01 -> S01)

| case | type | steps | expected | auto |
| --- | --- | --- | --- | --- |
| F05-H1 | happy | Tambah akun, klik "Ganti nama", isi nama baru "Akun Utama", simpan | Nama di kartu berubah jadi "Akun Utama", toast "Nama akun diubah." | e2e |
| F05-H2 | happy | Tambah akun, klik "Reset sesi" | Cookie jadi Tidak, RAM jadi Tidak, status jadi Baru, sesi warm akun itu hilang, notifikasi "Sesi di-reset" muncul | e2e |
| F05-H3 | happy | Tambah akun, klik "Hapus", konfirmasi di dialog browser | Akun hilang dari daftar, sesi, tugas, notifikasi, dan catatan akun itu ikut terhapus | e2e |
| F05-E1 | edge: rename ke nama kosong | Ganti nama jadi kosong, simpan | Error "Nama akun wajib diisi.", nama lama tetap | e2e |
| F05-E2 | edge: rename ke nama duplikat | Ada akun A dan B, ganti nama B jadi nama A | Error "Nama akun sudah dipakai.", nama B tetap | e2e |
| F05-E3 | edge: rename dengan emoji dan aksen | Ganti nama jadi "Akun Café ☕" | Nama tersimpan dan tampil persis | e2e |
| F05-E4 | edge: hapus dibatalkan | Klik "Hapus", pilih Batal di dialog konfirmasi browser | Akun tetap ada, tidak ada data yang hilang | e2e |
| F05-E5 | edge: hapus akun aktif | Aktifkan akun A, tambah akun B, hapus akun A | Akun aktif pindah ke akun yang tersisa, tidak ada akun aktif yang menunjuk ke akun yang dihapus | e2e |
| F05-E6 | edge: hapus akun terakhir | Hapus satu-satunya akun | Daftar kembali ke empty state "Belum ada akun", tidak ada akun aktif | e2e |
| F05-E7 | edge: refresh setelah kelola akun | Ganti nama akun, refresh halaman | Nama baru tetap tersimpan (persisten) | e2e |
| F05-E8 | edge: tombol back di tengah flow | Buka sheet ganti nama, tekan Escape | Sheet tertutup, nama lama tetap | e2e |
| F05-E9 | edge: lebar mobile 390px | Ulang F05-H1 dan F05-H3 di viewport 390x844 | Tombol aksi di kartu akun bisa diklik, tidak ada overflow horizontal | e2e |
| F05-E10 | edge: keyboard saja dan label screen reader | Ganti nama hanya dengan keyboard | Sheet bisa dibuka dan disimpan, axe tidak ada pelanggaran di layar Akun | e2e |
| F05-N1 | negative: rename akun yang sudah dihapus | Hapus akun, panggil renameAccount untuk id itu lewat lapisan data | Error "Akun tidak ditemukan." | smoke |
| F05-N2 | negative: reset sesi akun yang sudah dihapus | Hapus akun, panggil resetSession untuk id itu lewat lapisan data | Error "Akun tidak ditemukan." | smoke |
| F05-N3 | negative: tandai kedaluwarsa lalu buka workspace | Tandai akun kedaluwarsa, klik "Buka workspace" | Workspace tidak terbuka, pesan sesi kedaluwarsa tampil, lalu reset sesi memungkinkan akun dibuka lagi | e2e |

## F06 — Upload dan unduh di workspace (S05 -> S05)

| case | type | steps | expected | auto |
| --- | --- | --- | --- | --- |
| F06-H1 | happy | Buka workspace akun, pilih file txt kecil, klik "Simpan sebagai staging" | File muncul di daftar "Unduhan yang di-staging" dengan nama dan ukuran byte yang benar | e2e |
| F06-H2 | happy | Upload file, refresh halaman | File staging tetap ada di daftar (persisten) | e2e |
| F06-E1 | edge: file chooser dibatalkan | Buka workspace, klik "Simpan sebagai staging" tanpa memilih file | Toast error "Pilih file dulu.", tidak ada file yang di-staging | e2e |
| F06-E2 | edge: file lebih dari 10 MB | Coba staging file 11 MB lewat lapisan data | Error "File lebih dari 10 MB.", tidak ada file yang di-staging | smoke |
| F06-E3 | edge: tipe file tidak diizinkan | Coba staging file .exe lewat lapisan data | Error "Tipe file tidak diizinkan.", tidak ada file yang di-staging | smoke |
| F06-E4 | edge: file tanpa ekstensi | Coba staging file bernama "README" tanpa titik lewat lapisan data | Error "Tipe file tidak diizinkan.", tidak ada file yang di-staging | smoke |
| F06-E5 | edge: nama file dengan emoji dan aksen | Upload file "Laporan Café ☕.pdf" | Nama tersimpan dan tampil persis, tidak ada karakter rusak | e2e |
| F06-E6 | edge: tombol back di tengah flow | Buka workspace, klik tombol "Kembali" | Kembali ke halaman sebelumnya di history browser | e2e |
| F06-E7 | edge: refresh di tengah flow | Upload file, refresh halaman | File staging tetap ada, catatan workspace tetap ada | e2e |
| F06-E8 | edge: lebar mobile 390px | Ulang F06-H1 di viewport 390x844 | Input file dan tombol staging bisa dipakai, daftar muat di layar | e2e |
| F06-E9 | edge: keyboard saja dan label screen reader | Tab ke input file dan tombol staging hanya dengan keyboard | Label "Pilih file" terbaca, axe tidak ada pelanggaran di workspace | e2e |
| F06-N1 | negative: catatan lebih dari 5000 karakter | Isi catatan workspace 5001 karakter, simpan | Error "Catatan maksimal 5000 karakter.", catatan lama tidak berubah | smoke |
| F06-N2 | negative: judul tugas kosong di Monitor | Di Monitor, tambah tugas tanpa judul | Error "Judul tugas wajib diisi.", tugas tidak dibuat | e2e |
| F06-N3 | negative: judul tugas lebih dari 120 karakter | Isi judul tugas 121 karakter lewat lapisan data | Error "Judul tugas maksimal 120 karakter.", tugas tidak dibuat | smoke |

## Kasus lintas flow

| case | type | steps | expected | auto |
| --- | --- | --- | --- | --- |
| X-H1 | happy | Tambah 4 akun dan aktifkan satu per satu | Sesi warm maksimal 3, sesi paling lama tidak aktif dikeluarkan (LRU cap 3) | e2e |
| X-H2 | happy | Tambah akun, sync, tambah tugas, refresh halaman | Semua data tetap ada setelah refresh (persistensi localStorage) | e2e |
| X-E1 | edge: data rusak di localStorage | Isi localStorage key multi-akun-v1 dengan JSON rusak "{bukan json", reload halaman | Aplikasi tetap terbuka dengan state kosong, tidak ada halaman putih dan tidak ada crash | e2e |
| X-E2 | edge: data sebagian rusak | Isi localStorage dengan accounts berisi baris tanpa id, reload | Baris rusak dibuang, aplikasi tetap jalan | smoke |
| X-E3 | edge: dua tab sekaligus | Buka 2 tab, tambah akun di tab 1, reload tab 2 | Tab 2 menampilkan akun baru setelah reload | manual |
| X-E4 | edge: jaringan lambat atau offline | Matikan jaringan, muat ulang aplikasi | Aplikasi tetap terbuka (semua file lokal, tidak ada fetch jaringan) | manual |
| X-N1 | negative: tidak ada pemanggilan ke server asli | Jalankan semua flow sambil merekam request jaringan | Tidak ada request ke domain situs kerja dan tidak ada respons 5xx | e2e |

## Dugaan yang belum direproduksi (bukan bug, jangan laporkan sebagai bug)

- Perubahan localStorage di tab lain mungkin tidak langsung tampil di tab yang sudah terbuka sampai tab itu di-reload, karena aplikasi tidak memakai storage event. Belum diuji dengan dua tab nyata.
- Tanggal reset yang diisi lewat input date bisa bergeser satu hari di zona waktu negatif UTC, karena new Date("YYYY-MM-DD") dibaca sebagai tengah malam UTC. Belum diuji di zona waktu selain Asia/Jakarta.
- Dialog konfirmasi hapus memakai window.confirm bawaan browser, jadi tampilannya tergantung browser dan tidak bisa di-style. Bukan bug fungsional.

## Hasil pengujian (2026-12-10)

Playwright BERHASIL dijalankan, bukan diganti smoke test. Instalasi:
`npm i -D @playwright/test @axe-core/playwright` berhasil, `npx playwright
install chromium` berhasil (Chromium headless shell 159.0.8154.6).
Dev server `python3 -m http.server 8123 --directory app`, config
`playwright.config.ts` (baseURL http://127.0.0.1:8123, locale id-ID,
timezone Asia/Jakarta). Setiap spec gagal bila ada console error,
pageerror, atau respons 5xx (helper `failOnConsoleAnd5xx`).

- Playwright: 63 case, 63 lulus, 0 gagal (run terakhir, sesudah semua
  perbaikan). Spec: `e2e/f01` 12, `f02`, `f03`, `f04`, `f05`, `f06`,
  `x-cross` (termasuk test reproduksi BUG-001). Selector berbasis role
  dan label (`getByRole`, `getByLabel`), bukan class CSS.
- Smoke test lapisan data Node (`smoke-data.js`): 22 cek, 22 lulus,
  0 gagal. Mencakup validasi tambah akun, duplikat, sync manual,
  LRU cap 3, persistensi save/load, dan data rusak.
- Kasus manual yang belum dijalankan: X-E3 (dua tab) dan X-E4 (offline).
- Bug ditemukan: 6, semua sudah diperbaiki, 0 terbuka. S1: 0, S2: 1
  (BUG-001, fixed), S3: 3 (BUG-002, BUG-004, BUG-005, fixed), S4: 2
  (BUG-003, BUG-006, fixed). Rincian dan bukti di `replica/bugs.md`.
- Tidak ada bug S1 atau S2 yang masih terbuka, jadi tidak ada yang
  menghalangi lanjut ke `replica_diff`.
- Perbaikan juga diterapkan ke versi single-file
  `replica/multi-akun.html` (diregenerasi dari app/, 67.974 byte) dan
  diverifikasi bisa dibuka langsung dan tambah akun jalan.
