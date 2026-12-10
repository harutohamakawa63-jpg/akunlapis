# AkunLapis

Prototipe web: semua akun, satu layar.

AkunLapis adalah prototipe web untuk mengelola banyak akun di satu layar — tambah akun, ganti akun, pantau kuota, kelola sesi, dan catat tugas. Data hanya tersimpan lokal di browser (localStorage, key `akunlapis-v1`). Tanpa server, tanpa akun, tanpa pelacakan.

## Menjalankan

Buka `app/index.html` di browser, atau sajikan folder `app/` dengan server statis:

```bash
cd app
python3 -m http.server 8000
```

Versi single-file: `replica/multi-akun.html`.

## Test

```bash
npm install
npx playwright test
```

63 test Playwright lulus, 0 bug S1/S2 terbuka. Parity 72,0/100 — 5 must-have masih partial dan hanya bisa ditutup Android native (lihat `replica/diff.md`).

## Dokumen

- `replica/recon.md` — peta recon
- `replica/features.csv` — daftar fitur dan statusnya
- `replica/diff.md` — skor parity
- `replica/brand.md` — nama, palet, voice
- `replica/launch/` — landing, pricing, listing, launch plan
- `replica/deploy.md` — checklist preflight (deploy DITAHAN)
- `app/privacy.html`, `app/terms.html` — privacy policy dan terms

## Status

Prototipe web, bukan aplikasi resmi, dan tidak berafiliasi dengan aplikasi yang di-clone.
