# Architecture: Multi-Akun Muse (a rebuild of Muse Multi's core features)

Batasan yang dicatat dengan jujur di awal: ini adalah prototipe web, bukan build Android native. Lingkungan kerja ini tidak punya Java, Gradle, atau Android SDK (java tidak ditemukan, ANDROID_HOME kosong), tapi punya Node 24.22.1 dan Python 3.12.3. Target jangka panjang tetap Android native Kotlin + Jetpack Compose seperti aslinya, dan prototipe web ini hanya membuktikan vertical slice yang bisa dibangun dan diuji di sini. Prototipe web tidak bisa memberi isolasi cookie dan storage per profil seperti WebView Android, karena iframe browser tidak mengisolasi cookie per profil dan akses DOM lintas origin diblokir. Bagian yang memakai WebView asli, notifikasi Android, dan DownloadManager hanya disimulasikan di web dan harus dibangun ulang di Android.

## Stack

| layer | choice | why |
| --- | --- | --- |
| web | Next.js + TypeScript (App Router) | Stack default skill, server actions dan route handlers, bisa dibangun dan diuji dengan Node 24 di sini |
| styling | Tailwind + token dari replica_design | Token desain jadi satu sumber, konsisten di semua layar |
| mobile | Expo React Native, nanti | Satu codebase web dan mobile untuk prototipe, Android native Kotlin tetap target jangka panjang |
| database | Postgres di Supabase | Satu database, RLS dan Auth sudah built in, tanpa microservices |
| ORM | Drizzle | Ringan dan SQL-first, migrasi mudah dibaca dan diuji |
| auth | Supabase Auth | Login milik clone sendiri, bukan login muse.ai, magic link email tanpa password disimpan |
| payments | Tidak ada | Clone ini tidak punya fitur berbayar, jangan tambah Stripe |
| email | Tidak ada | Tidak ada email marketing atau email transaksional di v1, notifikasi hanya di dalam aplikasi |
| jobs | Vercel Cron | Probe status muse.ai tiap jam dan sync kuota tiap 6 jam per akun aktif |
| files | Supabase Storage | Hanya untuk file yang user staging sebelum dikirim ke muse.ai, jangan simpan konten muse.ai |
| hosting | Vercel | Deploy Next.js paling mudah, preview per pull request |

Satu database, tanpa microservices. Tiru fitur aplikasi original, jangan tiru arsitektur aplikasi original.

## Schema

Tables: 4. Access rules: RLS di Postgres Supabase, policy owner only di semua tabel.

```sql
-- lihat replica/schema.sql, migrasi pertama
```

Aturan skema: setiap tabel punya id uuid primary key dengan default gen_random_uuid, created_at dan updated_at timestamptz UTC, dan owner user_id yang merujuk auth.users dengan on delete cascade. Setiap foreign key punya aturan on delete yang diputuskan, yaitu cascade untuk sessions, telemetry_snapshots, dan scheduled_tasks saat akun dihapus, supaya penghapusan akun juga menghapus data turunannya sesuai GDPR. Setiap foreign key dan setiap kolom filter atau sort punya index. Field status memakai enum atau check constraint. Waktu disimpan sebagai timestamptz dalam UTC. Tidak ada kolom uang, karena tidak ada payments.

Constraint keras dari recon: satu akun hanya boleh punya satu sesi warm. Diselesaikan dengan partial unique index pada sessions(account_id) where warm = true. Persentase kuota dibatasi check 0 sampai 100. Unread count dan approvals count tidak boleh negatif.

## API

| method path | does | who | input | output | flow |
| --- | --- | --- | --- | --- | --- |
| GET /api/accounts | Daftar akun user | owner | filter status | list akun | F01, F02, F05 |
| POST /api/accounts | Buat profil akun baru | owner | display_name | account | F01 |
| GET /api/accounts/{id} | Detail satu akun | owner | id | account | F01, F03, F05 |
| PATCH /api/accounts/{id} | Rename akun dan edit nama terdeteksi | owner | display_name, detected_name | account | F05 |
| DELETE /api/accounts/{id} | Hapus akun dan semua data turunannya | owner | id | ok | F05 |
| POST /api/accounts/{id}/activate | Jadikan akun aktif di workspace | owner | id | session | F02 |
| POST /api/accounts/{id}/reset-session | Reset sesi akun, tandai cookie tidak tersimpan | owner | id | account | F05 |
| GET /api/accounts/{id}/workspace | Data workspace untuk satu akun | owner | id | account + session | F02, F06 |
| POST /api/accounts/{id}/sync-quota | Coba sync kuota dari sesi login user | owner | id | quota + last_sync_at | F03 |
| GET /api/accounts/{id}/quota | Baca kuota terakhir yang tersimpan | owner | id | quota | F03 |
| GET /api/sessions | Daftar sesi warm user | owner | - | list sessions | F02, F04 |
| POST /api/sessions/{id}/warm | Tandai sesi sebagai warm, LRU cap 3 | owner | id | session | F02 |
| DELETE /api/sessions/{id} | Tutup sesi warm | owner | id | ok | F02, F04 |
| GET /api/monitor | Ringkasan telemetri semua akun | owner | - | telemetry + probe | F03 |
| GET /api/monitor/ops | Ringkasan ops, VM live, unread, approvals, expired | owner | - | ops summary | F03 |
| GET /api/accounts/{id}/telemetry | Riwayat telemetri satu akun 7 hari | owner | id | list snapshots | F03 |
| GET /api/accounts/{id}/tasks | Daftar scheduled tasks satu akun | owner | id | list tasks | F03 |
| POST /api/accounts/{id}/tasks | Tambah scheduled task | owner | title, due_at | task | F03 |
| PATCH /api/tasks/{id} | Ubah status task | owner | status | task | F03 |
| GET /api/notifications | Daftar notifikasi dalam aplikasi | owner | - | list notifications | F04 |
| POST /api/notifications/{id}/open | Tandai notifikasi dibaca dan buka akun terkait | owner | id | account | F04 |
| POST /api/accounts/{id}/uploads | Staging upload ke Supabase Storage | owner | file | upload url | F06 |
| GET /api/accounts/{id}/downloads | Daftar unduhan yang sudah di-staging | owner | id | list downloads | F06 |

Jumlah route: 23.

Webhooks in: tidak ada, karena tidak ada Stripe dan tidak ada penyedia kalender. Webhooks out: tidak ada di v1.
Jobs: probe muse.ai tiap jam untuk status dan latensi, sync kuota tiap 6 jam per akun aktif dengan idempotency key per akun per hari, dan pembersihan sesi warm yang tidak aktif lebih dari 24 jam. Semua job best effort dan tidak pernah menyimpan password atau cookie muse.ai, clone hanya menyimpan metadata dan boolean cookie_stored.

Integrasi rapuh yang harus dicatat: sync kuota dan status VM memakai endpoint internal muse.ai (fetchSubscriptionAction dan /api/session) lewat sesi login user sendiri, bukan API publik resmi. Endpoint itu bisa berubah sewaktu-waktu dan membuat sync gagal, jadi sync selalu punya fallback manual dan selalu menampilkan last_sync_at. Jangan pernah memakai endpoint privat itu sebagai API resmi dan jangan simpan kredensial muse.ai di database.

## The parts that bite

- time zones: tanggal reset kuota mingguan ditampilkan dalam zona waktu user, tapi disimpan sebagai timestamptz UTC, dan cron jalan dalam UTC.
- idempotency: sync kuota memakai idempotency key per akun per hari, supaya cron yang jalan dua kali tidak menggandakan snapshot.
- races: dua tab yang mengaktifkan akun yang sama harus berebut satu sesi warm, partial unique index dan transaksi menjadi penengah, dan LRU cap 3 WebView warm di prototipe web berarti hanya 3 sesi yang ditandai warm.
- rate limit: probe dan sync dibatasi, maksimal satu probe per jam dan satu sync per 6 jam per akun, supaya muse.ai tidak memblokir.
- file size: upload staging dibatasi 10 MB per file di Supabase Storage.
- search: tidak ada search di v1, daftar akun difilter berdasarkan status saja.
- realtime: tidak ada realtime, monitor memakai polling 60 detik dan selalu menampilkan stempel sync terakhir.
- offline: prototipe web butuh jaringan, saat offline tampilkan data terakhir yang tersimpan beserta stempelnya.
- email deliverability: tidak berlaku, karena tidak ada email di v1.
- multi-tenancy: RLS per user_id di semua tabel, dan setiap query data layer juga memeriksa owner.
- GDPR deletion: hapus akun men-cascade ke sessions, telemetry_snapshots, dan scheduled_tasks, dan hapus user men-cascade ke semua tabel miliknya.

## Build order

1. Vertical slice: S01 Akun dan S05 Workspace, tabel accounts dan sessions, route POST dan GET /api/accounts, POST /api/accounts/{id}/activate, dan GET /api/accounts/{id}/workspace. Alurnya sign up dengan Supabase Auth, tambah akun, buka workspace, dan lihat daftar akun.
2. Must-haves: area accounts, yaitu rename, reset sesi, hapus akun, filter Semua Aktif Baru, dan indikator Cookie Tersimpan dan RAM Aktif. Area workspace, yaitu floating account switcher, file chooser staging, daftar unduhan, dan penanganan tombol Back lewat history.
3. Should-haves: area monitor, yaitu telemetri lokal, probe muse.ai, sync kuota manual dan cron, auto-detect nama dengan fallback edit manual karena iframe lintas origin tidak bisa membaca title, dan notifikasi dalam aplikasi.
4. Could-haves: VmStatePill, kartu MUSE OPS, floating quick-bar Chats Search Settings sebagai link yang membuka bagian muse.ai di iframe, bukan klik DOM karena lintas origin diblokir, dan optimasi build.
5. Fixes from replica-entrepreneur: setelah skill itu selesai berjalan.
