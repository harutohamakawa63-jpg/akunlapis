# Kebijakan Privasi — AkunLapis

Terakhir diperbarui: 10 Desember 2026. Salinan Markdown dari `app/privacy.html` (dokumen yang sama, halaman HTML-lah yang disajikan ke pengguna).

## 1. Data tersimpan di browser Anda, bukan di server kami

AkunLapis adalah prototipe web tanpa server. Semua yang Anda masukkan — nama akun, status akun, angka kuota, tugas, catatan, notifikasi, dan posisi switcher — hanya tersimpan di localStorage browser Anda, dengan kunci `akunlapis-v1`. Data itu tidak dikirim ke server mana pun, karena tidak ada server.

## 2. Tidak ada akun, tidak ada login

Tidak ada pendaftaran akun, tidak ada kata sandi, dan tidak ada login Google/Apple. Tidak ada data akun server yang bisa dihapus, karena tidak ada akun server.

## 3. Tidak ada pelacakan dan tidak ada analytics

Prototipe ini tidak memakai analytics dan tidak memakai cookie pelacakan. Satu-satunya catatan error adalah log error lokal: bila aplikasi mengalami error, pesannya disimpan di localStorage browser Anda (kunci `akunlapis-errors-v1`, maksimal 20 entri terakhir) dan bisa Anda lihat dan hapus di halaman Monitor. Log itu tidak dikirim ke server mana pun dan bukan error tracking eksternal. Tidak ada pihak ketiga yang menerima data Anda dari aplikasi ini.

## 4. Satu-satunya pengiriman data: tautan yang Anda buka sendiri

Tombol "Buka situs kerja di tab baru" membuka situs kerja di tab baru browser Anda. Setelah itu, interaksi Anda dengan situs tersebut diatur oleh kebijakan privasi situs tersebut, bukan oleh AkunLapis. AkunLapis tidak membaca, tidak mengambil, dan tidak menyimpan apa pun dari situs kerja — angka kuota hanya tersimpan setelah Anda menyalin dan mengisinya sendiri.

## 5. Menghapus data Anda

Hapus akun di aplikasi akan menghapus akun itu beserta sesi, tugas, notifikasi, dan catatannya dari localStorage browser Anda. Anda juga bisa menghapus seluruh data kapan saja dengan membersihkan data situs ini di pengaturan browser Anda. Tidak ada salinan data di tempat lain.

## 6. Bukan aplikasi resmi

AkunLapis bukan aplikasi resmi situs kerja mana pun dan tidak berafiliasi dengannya. Nama dan logo AkunLapis adalah milik prototipe ini.

## 7. Perubahan kebijakan ini

Bila AkunLapis suatu hari memakai server, analytics, atau layanan pihak ketiga, kebijakan ini akan diperbarui sebelum layanan itu dipakai, dan processor pihak ketiga akan dicantumkan di sini.
