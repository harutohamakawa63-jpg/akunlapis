# Spesifikasi komponen — clone Muse Multi

Catatan: tidak ada screenshot target, jadi spesifikasi ini dibangun dari recon.md dan token Neo-Bento orisinal di tokens.json. Warna accent adalah placeholder netral, warna brand final diserahkan ke replica_brand. Semua label di bawah memakai kata umum fungsional, copy final ditulis ulang di replica_brand. Ikon memakai set terbuka Lucide, font Inter, dan elemen button asli. Focus-visible selalu ring 2px dengan warna accent dan offset 2px. Loading mempertahankan label untuk screen reader. Token disebut dengan nama peran, bukan hex mentah.

## 1. Account card

- Varian: default, kedaluwarsa.
- Ukuran: penuh lebar konten, padding 16, gap 12, radius md 12.
- Token: surface, border 2px, text, text-muted, accent, danger untuk state kedaluwarsa, success untuk status aktif, warning untuk kuota hampir habis.
- State default: kartu surface dengan border tegas dan shadow card, nama akun teks base 16, subtitle teks sm 14 text-muted.
- State hover: shadow pop dan kursor pointer.
- State active: kartu tertekan, shadow hilang dan geser 2px ke arah shadow.
- State focus-visible: ring 2px accent dan outline offset 2px.
- State disabled: opacity 0.5 dan tidak bisa diklik.
- State loading: skeleton bar menggantikan nama dan kuota, label "Memuat akun" untuk screen reader.
- State error: border danger dan pesan teks sm danger, contoh "Gagal memuat akun, coba lagi".
- State empty: kartu kosong dengan teks "Belum ada akun, tambah akun pertama" dan tombol tambah akun.
- Badge: unread memakai accent dengan teks on-accent, approval memakai warning, keduanya teks xs 12.
- Kuota: dua bar progress, Weekly dan Additional, dengan label persen teks sm.
- Aksesibilitas keyboard: kartu adalah button, Tab untuk fokus, Enter atau Spasi untuk membuka workspace akun.
- Aksesibilitas screen reader: nama aksesibel berisi nama akun, status VM, persen kuota, dan jumlah pesan belum dibaca.
- Layar pemakai: S01 Akun.

## 2. Filter chip

- Varian: Semua, Aktif, Baru.
- Ukuran: tinggi 32, padding horizontal 12, teks sm 14, radius pill.
- Token: surface untuk tidak dipilih, accent dengan teks on-accent untuk dipilih, border 2px.
- State default: chip surface dengan border.
- State hover: border accent dan teks accent.
- State active: chip accent terisi.
- State focus-visible: ring 2px accent dan outline offset 2px.
- State disabled: opacity 0.5 dan tidak bisa dipilih.
- State loading: tidak berlaku, chip tidak memuat data sendiri.
- State error: tidak berlaku, kesalahan tampil di daftar akun, bukan di chip.
- State empty: chip tetap tampil walau daftar akun kosong.
- Aksesibilitas keyboard: chip adalah button, Tab untuk fokus, Enter atau Spasi untuk memilih, panah kiri dan kanan untuk pindah antar chip.
- Aksesibilitas screen reader: chip memakai pressed true atau false dan mengumumkan nama filter.
- Layar pemakai: S01 Akun.

## 3. Bottom nav dock

- Varian: Akun, Monitor, Sesi.
- Ukuran: tinggi 64, ikon 20, label teks xs 12, radius lg 20, padding 8.
- Token: surface, border 2px, text untuk tidak aktif, accent untuk aktif, text-muted untuk label tidak aktif.
- State default: ikon dan label tidak aktif dengan warna text-muted.
- State hover: ikon dan label berubah ke accent.
- State active: item aktif memakai accent dan indikator titik di bawah label.
- State focus-visible: ring 2px accent pada item yang difokuskan.
- State disabled: tidak berlaku, semua tab selalu bisa dibuka.
- State loading: tidak berlaku.
- State error: tidak berlaku, kesalahan tampil di isi halaman, bukan di nav.
- State empty: nav tetap tampil walau isi halaman kosong.
- Aksesibilitas keyboard: nav adalah tiga button, Tab untuk fokus, Enter atau Spasi untuk pindah tab, panah kiri dan kanan untuk pindah antar item.
- Aksesibilitas screen reader: nav memakai landmark navigation dan item aktif memakai current page.
- Layar pemakai: S01 Akun, S03 Monitor, S04 Sesi.

## 4. Floating account switcher

- Varian: tertutup, terbuka.
- Ukuran: tombol 48 kali 48 saat tertutup, panel lebar 280 saat terbuka, radius md 12.
- Token: surface, border 2px, text, text-muted, accent untuk akun aktif.
- State default: tombol mengambang dengan avatar huruf awal akun aktif.
- State hover: shadow pop.
- State active: panel terbuka berisi daftar akun.
- State focus-visible: ring 2px accent pada tombol dan tiap item akun.
- State disabled: tombol tidak bisa dibuka saat workspace sedang memuat sesi.
- State loading: item akun menampilkan spinner kecil dan label "Memuat sesi" untuk screen reader.
- State error: item akun yang gagal dimuat menampilkan teks danger "Sesi gagal dimuat".
- State empty: panel menampilkan teks "Belum ada akun lain" dan tombol tambah akun.
- Dragging: pointer menyeret tombol, posisi terakhir disimpan, dan tombol tidak menutupi tombol utama workspace.
- Aksesibilitas keyboard: tombol adalah button, Enter atau Spasi membuka panel, Escape menutup panel, panah atas dan bawah pindah antar akun, Enter memilih akun.
- Aksesibilitas screen reader: tombol mengumumkan "Ganti akun, akun aktif X", panel memakai menu dan tiap item memakai menuitem.
- Layar pemakai: S05 Workspace WebView.

## 5. Floating quick-bar

- Varian: Chats, Search, Settings.
- Ukuran: bar horizontal tinggi 48, tiap chip padding 12, radius pill, ikon 20.
- Token: surface, border 2px, text, accent untuk chip aktif.
- State default: bar mengambang di bawah workspace dengan tiga chip.
- State hover: chip berubah ke accent.
- State active: chip ditekan dan aksi dikirim ke workspace.
- State focus-visible: ring 2px accent pada chip yang difokuskan.
- State disabled: chip tidak aktif saat workspace belum selesai memuat.
- State loading: chip menampilkan spinner kecil dan label aksi tetap terbaca screen reader.
- State error: bila aksi gagal, tampilkan toast "Aksi gagal, coba lagi" dan bar tetap bisa dipakai.
- State empty: tidak berlaku, ketiga chip selalu ada.
- Dragging: pointer menyeret bar, posisi disimpan, dan bar bisa dilipat jadi satu tombol.
- Aksesibilitas keyboard: tiap chip adalah button, Tab untuk fokus, Enter atau Spasi untuk menjalankan aksi, Escape melipat bar.
- Aksesibilitas screen reader: tiap chip mengumumkan nama aksi dan statusnya.
- Layar pemakai: S05 Workspace WebView.

## 6. VmStatePill

- Varian: live, kedaluwarsa.
- Ukuran: tinggi 24, padding horizontal 8, teks xs 12, radius pill.
- Token: success untuk live, danger untuk kedaluwarsa, on-accent untuk teks di atas warna isi.
- State default: pill live berisi teks "VM aktif" dengan titik success.
- State hover: tidak ada aksi, pill bukan button.
- State active: tidak berlaku.
- State focus-visible: tidak berlaku karena pill bukan interaktif.
- State disabled: tidak berlaku.
- State loading: pill menampilkan teks "Memeriksa status" dengan warna text-muted.
- State error: pill menampilkan teks "Status tidak diketahui" dengan warna warning.
- State empty: pill tidak tampil bila data VM belum ada.
- Aksesibilitas keyboard: pill tidak bisa difokuskan.
- Aksesibilitas screen reader: pill memakai status dan mengumumkan teks status VM.
- Layar pemakai: S01 Akun, S03 Monitor.

## 7. Quota progress bar

- Varian: Weekly, Additional.
- Ukuran: tinggi 8, radius pill, label teks sm 14 di atas bar.
- Token: surface untuk trek, accent untuk isian Weekly, success untuk isian Additional, warning di atas 80 persen, danger di atas 95 persen.
- State default: bar terisi sesuai persen terpakai dengan label persen dan tanggal reset.
- State hover: tooltip menampilkan persen dan sisa token.
- State active: tidak berlaku.
- State focus-visible: bar bisa difokuskan dan ring 2px accent tampil.
- State disabled: tidak berlaku.
- State loading: bar menampilkan animasi shimmer dan label "Memuat kuota" untuk screen reader.
- State error: bar menampilkan teks danger "Kuota gagal disinkronkan" dan tombol coba lagi.
- State empty: bar menampilkan 0 persen dengan label "Belum ada data kuota".
- Aksesibilitas keyboard: bar bisa difokuskan dengan Tab dan nilai persen dibaca screen reader.
- Aksesibilitas screen reader: bar memakai progressbar dengan nilai sekarang, minimum 0, dan maksimum 100.
- Layar pemakai: S01 Akun, S03 Monitor.

## 8. MUSE OPS card

- Varian: default.
- Ukuran: penuh lebar konten, padding 16, gap 12, radius md 12.
- Token: surface, border 2px, text, text-muted, accent, danger untuk akun kedaluwarsa, warning untuk approval tertunda.
- State default: kartu berisi empat angka ringkasan, yaitu VM live, pesan belum dibaca, approval tertunda, dan akun kedaluwarsa, lalu daftar scheduled tasks per akun.
- State hover: kartu tidak bisa diklik, tidak ada perubahan hover.
- State active: tidak berlaku.
- State focus-visible: tidak berlaku pada kartu, fokus ada pada tautan di dalam daftar task.
- State disabled: tidak berlaku.
- State loading: angka diganti skeleton dan label "Memuat ringkasan ops" untuk screen reader.
- State error: kartu menampilkan teks danger "Ringkasan gagal dimuat" dan tombol coba lagi.
- State empty: kartu menampilkan teks "Belum ada scheduled task" saat daftar kosong.
- Aksesibilitas keyboard: tiap task adalah tautan, Tab untuk fokus dan Enter untuk membuka akun terkait.
- Aksesibilitas screen reader: angka ringkasan memakai heading dan daftar task memakai list.
- Layar pemakai: S03 Monitor.

## 9. Bottom sheet

- Varian: tambah akun.
- Ukuran: lebar penuh sampai 560, radius lg 20 di sudut atas, padding 16.
- Token: surface, border 2px di atas, text, text-muted, accent untuk tombol utama, danger untuk tombol batal yang destruktif bila ada.
- State default: sheet terbuka dari bawah dengan field nama profil dan tombol simpan.
- State hover: tombol simpan berubah ke shadow pop.
- State active: tombol simpan tertekan saat menyimpan.
- State focus-visible: ring 2px accent pada field dan tombol.
- State disabled: tombol simpan tidak aktif bila nama profil kosong.
- State loading: tombol simpan menampilkan spinner dan label tetap "Menyimpan akun" untuk screen reader.
- State error: field menampilkan pesan danger di bawah field, contoh "Nama akun sudah dipakai".
- State empty: field kosong dengan placeholder "Nama akun, contoh Akun kerja".
- Aksesibilitas keyboard: fokus masuk ke field saat sheet terbuka, Tab bergerak di dalam sheet, Escape menutup sheet.
- Aksesibilitas screen reader: sheet memakai dialog dengan judul "Tambah akun" dan field memakai label.
- Layar pemakai: S02 Tambah Akun.

## 10. Notification

- Varian: pesan masuk, approval tertunda.
- Ukuran: item notifikasi di dalam aplikasi, padding 12, radius md 12, ikon 20.
- Token: surface, border 2px, text, text-muted, accent untuk pesan, warning untuk approval.
- Catatan platform: target asli memakai notifikasi Android dengan deep-link, clone web memakai item notifikasi di dalam aplikasi dan toast, dan hanya memakai Notification API browser bila user memberi izin.
- State default: item menampilkan judul, isi singkat, waktu, dan nama akun terkait.
- State hover: item menampilkan latar surface dan kursor pointer.
- State active: item ditekan dan membuka workspace akun terkait.
- State focus-visible: ring 2px accent pada item yang difokuskan.
- State disabled: item tidak bisa dibuka bila akun terkait sudah dihapus.
- State loading: item menampilkan skeleton saat daftar notifikasi dimuat.
- State error: daftar menampilkan teks danger "Notifikasi gagal dimuat".
- State empty: daftar menampilkan teks "Belum ada notifikasi".
- Aksesibilitas keyboard: item adalah button, Tab untuk fokus, Enter atau Spasi untuk membuka akun terkait.
- Aksesibilitas screen reader: item mengumumkan jenis notifikasi, nama akun, dan waktu.
- Layar pemakai: S06 Notifikasi Android, dan di clone web sebagai daftar notifikasi di S01 Akun.
