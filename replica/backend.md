# Backend — Multi Akun

Tanggal: 2026-12-10. Skill: replica_backend. Prinsip anti-slop: tidak ada data palsu yang disajikan sebagai data nyata, tidak ada placeholder, tidak ada angka yang dikarang.

## Yang tidak berlaku untuk clone ini

Clone ini adalah container lokal, bukan SaaS. Auth-nya adalah login situs kerja milik user sendiri di tab browser, bukan akun baru di clone. Karena itu bagian berikut dari skill replica_backend TIDAK dibangun dan TIDAK boleh diklaim ada:

- Pendaftaran email dengan verifikasi, reset password, dan magic link. Tidak ada.
- OAuth Google atau Apple. Tidak ada.
- Stripe payments dan webhook. Tidak ada, clone ini tidak punya fitur berbayar.
- Email transaksional Resend atau Postmark. Tidak ada.
- Google Calendar. Tidak ada.
- Cookie http-only dan sesi server. Tidak ada, karena tidak ada server di prototipe ini.

## Migrasi dari schema.sql

File replica/schema.sql (4 tabel: accounts, sessions, telemetry_snapshots, scheduled_tasks, RLS owner only, 14 index) BELUM dijalankan ke Postgres sungguhan. Alasannya jujur: tidak ada Postgres di lingkungan ini dan tidak ada kredensial Supabase yang diberikan user, dan tidak boleh ada spending. Supabase/Postgres tetap langkah berikut bila user memberi kredensial lewat jalur aman. Jangan pernah klaim backend Supabase sudah jalan.

## Lapisan data yang dipakai sekarang

Lapisan data persisten di sisi klien, localStorage dengan key berversi `multi-akun-v1`. Satu key menyimpan satu dokumen JSON: accounts, tasks, notifications, sessions, downloads, notes per akun, activity 30 hari terakhir, switcherPos, dan activeAccountId. Setiap mutasi memanggil save, jadi data tetap ada setelah refresh browser.

Fungsi load dan save:

- loadStore: baca dan parse JSON, validasi tiap array dan tiap baris, baris yang rusak dibuang, data yang rusak total jatuh ke state kosong yang aman. Aplikasi tidak pernah crash karena data rusak di localStorage.
- saveStore: tulis JSON ke localStorage, gagal tulis ditelan dengan aman dan mengembalikan false.
- persist: catat aktivitas hari ini lalu saveStore. Dipanggil setiap mutasi data.
- recordActivity: hitung aksi per hari untuk grafik aktivitas 7 hari. Grafik hanya menampilkan aksi nyata user, hari tanpa aksi bernilai 0.

Fungsi data (tanda tangan sama seperti API di architecture.md):

- listAccounts, getAccount, createAccount, renameAccount, setDetectedName, deleteAccount, resetSession, markExpired, markLoggedIn, activateAccount, getWorkspace, warmSession, listSessions, closeSession
- syncQuotaManual, getQuota (syncQuota tanpa input sengaja melempar error)
- getMonitor, getOps, getTelemetry
- listTasks, addTask, updateTaskStatus, deleteTask
- listNotifications, markNotificationRead, deleteNotification, openNotification
- getAccountNotes, setAccountNotes
- stageUpload, listDownloads

## Yang sekarang benar-benar bekerja dan persisten

- Aplikasi mulai KOSONG. Tidak ada akun, tugas, atau notifikasi contoh yang muncul otomatis.
- Tambah akun, rename akun (validasi duplikat dan maks 60 karakter), hapus akun beserta sesi, tugas, notifikasi, dan catatannya.
- Reset sesi, tandai sesi kedaluwarsa, tandai sudah login (dicatat hanya setelah user menandainya sendiri).
- Aktifkan akun, sesi warm dengan LRU cap 3, tutup sesi warm, posisi floating switcher tersimpan.
- Sync kuota manual: user menyalin angka dari situs kerja dan mengisi persen Weekly dan Token Tambahan (0 sampai 100), sisa token, dan tanggal reset. lastSyncAt diisi waktu nyata saat menyimpan. Tidak ada angka kuota yang dikarang dan tidak ada endpoint situs kerja yang dipanggil.
- Scheduled tasks: tambah, ubah status, hapus. Tugas tersimpan per akun.
- Notifikasi: hanya muncul dari aksi nyata di aplikasi (akun ditambah, kuota disinkronkan, sesi di-reset, sesi kedaluwarsa). Bisa ditandai dibaca, dibuka ke akun terkait, dan dihapus.
- Catatan workspace per akun, tersimpan persisten, maks 5000 karakter.
- Upload staging: maks 10 MB dan hanya tipe yang diizinkan (pdf, png, jpg, jpeg, gif, webp, txt, md, csv, doc, docx, xls, xlsx, ppt, pptx, zip). Hanya metadata file yang disimpan, bukan isi file.
- Monitor: hanya menampilkan data nyata. Heap JS hanya bila performance.memory tersedia, RAM hanya bila navigator.deviceMemory tersedia, storage adalah ukuran data tersimpan di localStorage dalam KB, WebView ditulis tidak berlaku di web, probe ditulis tidak dijalankan karena aplikasi tidak memanggil situs kerja, grafik aktivitas hanya dari aksi nyata user.

## Checklist keamanan

- [x] Tidak ada live key, password, atau token di kode, di chat, atau di file skill.
- [x] Tidak ada kredensial situs kerja yang disimpan. Cookie hanya dicatat sebagai boolean cookieStored setelah user menandai login sendiri.
- [x] Tidak ada data user di URL atau log. ID akun hanya dipakai di hash routing lokal.
- [x] Tidak ada endpoint privat situs kerja yang dipanggil. Tidak ada fetch ke domain target, tidak ada iframe.
- [x] Upload dibatasi 10 MB dan tipe file diizinkan secara allowlist.
- [x] Validasi input di semua form: nama akun wajib, tidak boleh duplikat, maks 60 karakter; persen kuota 0 sampai 100 dan bilangan bulat; tanggal reset harus valid; judul tugas maks 120 karakter; catatan maks 5000 karakter.
- [x] Validasi penuh jalan sebelum mutasi apa pun, supaya sync yang gagal tidak mengubah data setengah jalan.
- [x] Hapus akun benar-benar menghapus data turunannya (sesi, tugas, notifikasi, catatan).
- [x] .env.example hanya berisi nama variabel tanpa nilai. Tidak ada file .env di repo.

## Yang belum dibuat

- Supabase/Postgres dari schema.sql (butuh kredensial user, belum ada).
- Auth email, OAuth, Stripe, email transaksional (tidak berlaku untuk clone ini, lihat bagian atas).
- Isolasi cookie dan storage per profil seperti WebView Android (tidak bisa di web, tetap target Android native).
- Sync kuota otomatis dari situs kerja (tidak bisa tanpa endpoint resmi; yang ada hanya input manual yang jujur).
- Notifikasi sistem Android (yang ada hanya daftar di dalam aplikasi dan Notification API browser yang opsional).
- DownloadManager Android (yang ada hanya daftar staging lokal).
