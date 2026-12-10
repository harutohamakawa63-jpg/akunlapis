# Launch plan — AkunLapis

Tanggal: 2026-12-10
Status produk: prototipe web. Parity 72,0/100, 63 test Playwright lulus,
0 bug S1/S2 terbuka, 5 must-have partial (hanya bisa ditutup Android
native). **Belum bisa ship** menurut `replica/diff.md`. Rencana di bawah
ini adalah rencana beta/waitlist, bukan peluncuran ke toko aplikasi.

## Waitlist / beta

- Buka waitlist sebelum peluncuran toko: formulir sederhana (nama + email)
  yang disimpan oleh pengguna — belum dibuat, belum ada penyedia formulir
  yang dipilih.
- Beta tertutup: 10 pengguna pertama (lihat di bawah) memakai file
  prototipe web `replica/multi-akun.html` dan memberi masukan lewat
  email/chat langsung. Tidak ada akun server, tidak ada telemetri yang
  dikirim keluar.
- Kriteria keluar dari beta: 10 pengguna beta memakai AkunLapis selama
  2 minggu, tidak ada bug S1/S2 baru, dan setidaknya 5 dari 10 bisa
  menyelesaikan alur tambah akun → isi kuota → ganti akun tanpa bantuan.

## Analytics dan error tracking

- **Status sebenarnya: belum live.** Prototipe web tidak mengirim analytics
  apa pun dan tidak punya error tracking. Tidak ada data pengguna yang
  dikumpulkan.
- Sebelum peluncuran: pasang analytics yang menghormati privasi (tanpa
  pelacakan lintas situs) dan error tracking, lalu tulis kebijakan privasi
  yang menyatakan data apa yang dikumpulkan — saat ini jawabannya: tidak
  ada, karena data tersimpan di browser pengguna (localStorage key
  `akunlapis-v1`).
- Jangan klaim analytics sudah live sebelum dipasang.

## Tempat berkumpulnya pengguna yang tidak puas dengan original

- Untuk target sendiri: **tidak ada yang ditemukan.** Tidak ada review,
  forum, atau komunitas pengguna target yang terbaca (lihat
  `replica/feedback.md`: 0 review).
- Konteks kategori (bukan komunitas target): thread LINUX DO tentang
  "How do you maintain multiple Muse accounts?" yang melahirkan alat
  Stacking (109 like, 107 balasan per 2026-11-28, menurut liputan
  stringers.io), dan server Discord Muse Agent tempat alat Multi-AI Tabs
  dipamerkan (museagent.news, 2026-11-01). Tempat-tempat ini membahas
  rasa sakit kategori multi-akun secara umum, bukan target — jangan
  mengklaim mereka sebagai pengguna target yang tidak puas.
- Rencana: bila beta dibuka, pantau thread kategori tersebut dan jawab
  dengan perbaikan yang ditawarkan AkunLapis, bukan dengan spam.

## Rencana posting Product Hunt / Hacker News

- Judul draf: "AkunLapis — semua akun Anda terlihat dalam satu layar".
- Pembuka: perbaikan yang ditawarkan, bukan fitur parity semata —
  "Saya lelah tidak tahu akun mana yang masih punya kuota, jadi saya
  membuat satu layar yang menampilkan kuota dan status semua akun — dan
  bila angkanya belum diisi, layarnya berkata begitu, bukan mengarang."
- Isi posting: demo alur tambah akun → isi kuota → ganti akun, daftar
  batasan web yang dinyatakan jujur (isolasi penuh butuh Android native),
  dan tautan ke prototipe web.
- Waktu: setelah beta tertutup selesai dan kriteria keluar beta terpenuhi.
  Jangan posting sebelum itu — posting lebih awal hanya mengundang
  pengguna ke produk yang belum bisa ship.
- Hacker News: posting sebagai "Show HN" dengan penjelasan teknis
  singkat (localStorage, tanpa server, tanpa angka palsu).

## 10 pengguna pertama

Belum ada nama nyata. Jangan fabrikasi nama. Kriteria dan cara merekrut:

| # | Kriteria | Cara merekrut |
| --- | --- | --- |
| 1–3 | Punya 3+ akun di satu situs kerja dan berganti akun tiap hari | Tanyakan di thread kategori multi-akun (LINUX DO, Discord Muse Agent) — satu pesan, bukan spam |
| 4–6 | Pernah kehilangan sesi karena login-logout berulang | Sama; tawarkan beta tertutup, bukan tautan unduhan massal |
| 7–8 | Memantau kuota manual (spreadsheet/catatan) hari ini | Komunitas pengguna alat multi-akun lain; tawarkan perbandingan |
| 9–10 | Pengguna baru multi-akun (1–2 akun) yang ingin rapi sejak awal | Lingkaran pengguna sendiri; minta masukan soal kejelasan alur |

Untuk tiap pengguna: ajak bicara langsung (chat/email), catat pekerjaan
yang mereka lakukan dengan AkunLapis, dan minta izin tertulis sebelum
memakai kata-kata mereka di materi apa pun. Kata-kata reviewer/pengguna
beta adalah riset, bukan testimoni, sampai mereka memberi izin.

## Yang masih kurang sebelum deploy

- Keputusan deploy belum diberikan pengguna (langkah replica_deploy belum
  dijalankan, dan tidak dijalankan di sini).
- Screenshot landing belum diambil (favicon, app icon 1024x1024, dan gambar
  sosial 1200x630 sudah dibuat).
- Kebijakan privasi sudah dibuat; waitlist dan URL support sudah dibuat
  2026-12-10 (formulir lokal di `app/waitlist.html`, dukungan di
  `app/support.html`, jalur laporan via GitHub Issues).
- Cek trademark resmi belum dijalankan (lihat `replica/brand.md`).
- 10 string voice baru sudah diterapkan ke `app/` (lihat `replica/brand.md`).
- Analytics dan error tracking eksternal belum live; yang ada hanya log
  error lokal di browser pengguna (lihat `replica/deploy.md`).
