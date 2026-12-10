# Recon map: Muse Multi (Android)

Scope: core loop multi-akun muse.ai, tambah akun, ganti akun, buka muse.ai di WebView terisolasi, pantau kuota dan status VM
For: pengguna yang punya banyak akun muse.ai
Date: 2026-12-10

## Sources

| # | source | URL | notes |
| --- | --- | --- | --- |
| 1 | GitHub README | https://github.com/gustitriprayoga/muse-multi | sumber utama, dibaca 2026-12-09 dan 2026-12-10, commit b458c1c238fc2e80f861b47393e64b13017726a6 |
| 2 | GitHub Releases | https://github.com/gustitriprayoga/muse-multi/releases | v1.1.0, v1.2.0, v1.3.0, v1.3.1, changelog per versi |
| 3 | GitHub repo page | https://github.com/gustitriprayoga/muse-multi | repo publik, dibuat 2026-12-01, 20 bintang, 14 fork, 5 commit, 4 rilis |

Catatan metode: recon ini hanya dari halaman publik di atas, sesuai skill replica_recon. Kode sumber target tidak dibaca dan tidak disalin. Screenshot pengguna tidak tersedia di repo, jadi layar di bawah diinferensi dari deskripsi README, bukan dari observasi langsung di aplikasi. Lisensi repo tidak tercantum di halaman GitHub yang dibaca, jadi jangan klaim MIT atau lisensi lain sampai dicek di file LICENSE.

## Core loop

Pengguna dengan banyak akun muse.ai membuka satu akun di WebView terisolasi, ganti akun tanpa login ulang, dan memantau kuota serta status sesi tiap akun.

## Screens

| ID | screen | route / how to reach | purpose | key components | states seen |
| --- | --- | --- | --- | --- | --- |
| S01 | Akun | Home tab Akun | Daftar profil akun dan ganti akun | kartu akun, filter Semua/Aktif/Baru, indikator Cookie Tersimpan dan RAM Aktif, tombol tambah akun, badge unread dan approval, VmStatePill, bar kuota Weekly dan Additional, stempel sync terakhir | empty, filled, expired |
| S02 | Tambah Akun | Tombol tambah di S01 | Buat profil baru | bottom sheet, field nama profil | empty, filled |
| S03 | Monitor | Home tab Monitor | Ringkasan telemetri dan ops | kartu telemetri, grafik aktivitas 7 hari, probe status dan latensi muse.ai, kartu MUSE OPS | filled, error, loading |
| S04 | Sesi | Home tab Sesi | Kelola tab WebView warm di RAM | daftar tab warm, daftar profil dengan cookie tersimpan | empty, filled |
| S05 | Workspace WebView | Tap kartu akun di S01 atau deep-link notifikasi | Pakai muse.ai di WebView terisolasi | WebView muse.ai, floating account switcher draggable, floating quick-bar Chats/Search/Settings, file chooser, DownloadManager, tombol Back | loading, filled, error, session expired |
| S06 | Notifikasi Android | Di luar aplikasi, tap notifikasi | Buka akun terkait saat ada pesan atau approval | notifikasi channel Pesan Masuk Muse, channel Persetujuan Muse, deep-link ke akun | filled |

## Flows

```
F01 Tambah akun baru dan login muse.ai
    S01 -> S02 -> S05
    happy path clicks: 3
    edge: login gagal, sesi kedaluwarsa, izin notifikasi ditolak

F02 Ganti akun
    S05 -> S05
    happy path clicks: 2
    edge: profil target belum login, WebView target mati di background dan harus reload

F03 Pantau kuota dan status akun
    S01 -> S03
    happy path clicks: 2
    edge: kuota gagal sync, muse.ai tidak bisa di-probe, endpoint internal berubah

F04 Terima notifikasi pesan atau approval lalu buka akun terkait
    S06 -> S05
    happy path clicks: 1
    edge: izin POST_NOTIFICATIONS belum diberi, deep-link ke akun yang sudah dihapus

F05 Kelola akun
    S01 -> S01
    happy path clicks: 2
    edge: reset sesi menghapus login, hapus akun tidak bisa dibatalkan

F06 Upload dan unduh di workspace
    S05 -> S05
    happy path clicks: 2
    edge: file chooser dibatalkan, unduhan gagal, koneksi hanya HTTPS
```

## Components

| component | variants | states | used on |
| --- | --- | --- | --- |
| Account card | default, expired | default, unread, approval pending, expired | S01 |
| Filter chip | Semua, Aktif, Baru | selected, unselected | S01 |
| Bottom nav dock | Akun, Monitor, Sesi | active, inactive | S01, S03, S04 |
| Floating account switcher | expanded, collapsed | default, dragging | S05 |
| Floating quick-bar | Chats, Search, Settings | expanded, collapsed, dragging | S05 |
| VmStatePill | live, expired | live, expired | S01, S03 |
| Quota progress bar | Weekly, Additional | low, high, full | S01, S03 |
| MUSE OPS card | default | default | S03 |
| Bottom sheet | add account | open, closed | S02 |
| Notification | message, approval | delivered, tapped | S06 |

## Inferred data model

```
Account  id, detectedName, cookieStored, ramActive, vmState, vmName, expired,
         unreadCount, pendingApprovalsCount, scheduledTasks,
         quotaWeeklyPercentUsed, quotaWeeklyResetDate,
         quotaAdditionalPercentUsed, quotaAdditionalRemaining, quotaAdditionalPermanent,
         lastSyncAt
         evidence: S01 kartu akun dan S03 kartu MUSE OPS, README fitur v1.3.0 dan v1.3.1
         confidence: medium

Session  profileId, warm, currentUrl, floatingSwitcherLastPosition
         evidence: S04 daftar tab warm dan S05 floating switcher menyimpan posisi terakhir
         confidence: medium

Telemetry  jvmHeap, deviceRam, profileStorage, webViewVersion, activity7Days,
           probeStatus, probeLatency
           evidence: S03 MonitorPage, README telemetri lokal
           confidence: medium
```

Relationships: Account 1-n Session, Account 1-1 Telemetry snapshot, Account 1-n ScheduledTask.

## Feature matrix

See `features.csv`. Must: 12, should: 5, could: 4, skip: 3.

## Out of scope (cannot or should not be cloned)

- muse.ai sendiri, yaitu aplikasi web, konten, akun, dan backend langganannya, clone hanya membaca lewat sesi login user
- Server Action fetchSubscriptionAction dan endpoint /api/session milik muse.ai, keduanya bisa berubah dan membuat sync kuota rusak
- Mesin Chromium WebView Android itu sendiri
- Nama, logo, dan branding Muse dan muse.ai, clone harus di-rebrand total sebelum launch
- Katalog, network, dan data milik muse.ai

## Size

Screens 6, flows 6, entities 3. Hard parts: isolasi multi-profil WebView, sync kuota otomatis lewat endpoint internal muse.ai, deteksi pesan dan approval untuk notifikasi, auto-recovery renderer crash dan LRU cap 3 WebView warm. Size: M.
