# Dukungan — AkunLapis

Terakhir diperbarui: 10 Desember 2026. Salinan Markdown dari `app/support.html` (dokumen yang sama, halaman HTML-lah yang disajikan ke pengguna).

## Jalur dukungan

Tidak ada email support dan tidak ada live chat, karena belum ada layanan itu. Jalur dukungan yang ada: [GitHub Issues repo AkunLapis](https://github.com/harutohamakawa63-jpg/akunlapis/issues) — laporkan bug atau minta fitur di sana.

## FAQ singkat

- **Apakah AkunLapis membaca kuota saya otomatis?** Tidak. Angka kuota diisi manual dari situs kerja; AkunLapis tidak memanggil endpoint privat situs kerja dan tidak menyimpan kata sandi atau cookie situs kerja.
- **Apakah sesi tiap akun benar-benar terisolasi?** Di web, data tiap akun dipisah di browser ini, tetapi cookie dan storage tidak terisolasi seperti WebView Android. Isolasi penuh adalah pekerjaan Android native yang belum dikerjakan.
- **Di mana data saya disimpan?** Di browser Anda (localStorage, kunci `akunlapis-v1`). Tidak ada server AkunLapis yang menyimpan data Anda.
- **Bisakah saya mengimpor akun dari alat sejenis?** Belum. Importer belum dibangun; tambah akun secara manual untuk sekarang.
- **Apakah AkunLapis aplikasi resmi situs kerja?** Bukan. Container multi-akun buatan independen, bukan aplikasi resmi dan tidak berafiliasi.
- **Berapa biaya AkunLapis?** Prototipe web ini gratis. Tidak ada tier berbayar saat ini.
- **Data saya hilang setelah membersihkan browser. Bisa dipulihkan?** Tidak. Data hanya ada di browser Anda dan tidak ada salinannya di tempat lain.
