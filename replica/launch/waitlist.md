# Waitlist — AkunLapis

Terakhir diperbarui: 10 Desember 2026. Salinan Markdown dari `app/waitlist.html` (dokumen yang sama, halaman HTML-lah yang disajikan ke pengguna).

## Daftar waitlist beta

AkunLapis masih prototipe web dan belum dibuka untuk umum. Formulir waitlist meminta nama dan email untuk ikut beta tertutup nanti.

## Yang disimpan, dan di mana

Daftar ini hanya tersimpan di localStorage browser pengguna (kunci `akunlapis-waitlist-v1`). Daftar ini **belum terkirim ke server mana pun**, karena belum ada server waitlist. Bila server waitlist dibangun nanti, data ini perlu diisi ulang. Tidak ada email konfirmasi yang dikirim.

Jumlah pendaftar yang ditampilkan di halaman waitlist adalah jumlah entri di localStorage browser itu sendiri — bukan jumlah pendaftar global, karena tidak ada server yang menghitungnya.

## Menghapus daftar

Pengguna bisa menghapus daftarnya di browser itu dengan tombol "Hapus daftar saya di browser ini" di halaman waitlist, atau dengan membersihkan data situs di pengaturan browser.
