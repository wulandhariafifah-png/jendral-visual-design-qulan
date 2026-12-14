# Uji Runtime Aplikasi Jendral — 14 Desember 2026

Persetujuan Qulan untuk uji runtime aman. Batasan: tanpa kredensial, tanpa layanan/API berbayar,
tanpa unggah data, script dibaca sebelum dijalankan, tanpa hooks, tanpa install paket,
lingkungan terisolasi di folder ini. Lingkungan: Python Pillow 10.2.0, Node v24.22.1.

## 1. instagram-carousel-skill — PASS (renderer)

- Script dibaca dulu: `render_carousel.py` hanya menulis ke `--out`; satu-satunya jalur jaringan
  adalah fallback unduh font bila font terbundle hilang (`font_path()` baris 84-98).
- **Temuan penting:** salinan upstream di skill TIDAK memuat font `.ttf` (hanya `OFL-*.txt`),
  dan contoh upstream merujuk `avatar.png`/`screens/plodd-week.png` yang juga tidak ikut tersalin.
  Menjalankan script apa adanya dari upstream akan memicu unduh font dari jaringan.
  Font asli ditemukan di clone `~/workspace/jendral-visual-design/repos/social-media-skills_instagram-carousel-skill/.../fonts/`
  (Inter.ttf 876.576 B, InstrumentSerif-Regular.ttf 70.012 B) dan disalin ke `carousel/fonts/`
  di folder uji ini, sehingga fallback tidak terpicu. Perbaikan yang disarankan: salin kedua
  `.ttf` (+ OFL yang sudah ada) ke upstream skill.
- Perintah: `cd carousel && python3 scripts/render_carousel.py carousel.json --out out/`
  (spec contoh buatan sendiri 5 slide: cover/text/step/list/cta, tanpa gambar eksternal).
- Hasil: exit 0, `Rendered 5 slides (1080x1350)`, manifest `warnings: []`.
- Bukti (`carousel/out/`): slide-01.jpg 1080x1350 114.770 B; slide-02.jpg 84.203 B;
  slide-03.jpg 95.038 B; slide-04.jpg 77.112 B; slide-05.jpg 77.914 B (semua JPEG RGB 1080x1350,
  diverifikasi Pillow); contact-sheet.png 1896x482 178.243 B (dilihat visual: 5 slide terbaca,
  aksen oranye, panah cover); cover-grid.png 270x360 30.534 B; manifest.json 1.838 B.
- NOT RUN: `upload_parts.py` (butuh sesi WoopSocial/kredensial).

## 2. wakuwaku — PASS sebagian (logika murni); browser interaktif NOT RUN

- Jest tidak dijalankan: `node_modules` tidak ada; install jest+jest-environment-jsdom+canvas
  (native) dihindari sesuai batasan. Test Jest upstream tetap NOT RUN.
- Yang dijalankan: `node --check` pada 8 file `src/*.js` + 6 file `tests/*.js` — semua syntax OK.
- Harness aman `wakuwaku/harness.js` memuat modul murni `page.js`+`templates.js` dengan cara
  yang sama seperti `tests/setup.js` (tanpa fabric/jsdom/CDN): preset B5 1820x2570,
  canvas 1780x2530, 5 preset halaman valid, 16 template menghasilkan panel dalam batas
  (4koma 4, 2x3/3x2 6, shonen-6 6, shonen-5 5, webtoon-strip 5, manga-classic 5,
  splash/diagonal/l-shape/tiered/wide 3, asymmetric-4 4). Exit 0.
- Bukti: `wakuwaku/panels-manga-classic.json` (1.124 B, geometri 5 panel) dan
  `wakuwaku/panel-manga-classic.png` 623x885 4.384 B (render Pillow dari geometri wakuwaku
  skala 0,35 — BUKAN render Fabric/browser; dilihat visual: 2 panel atas + 3 panel bawah).
- Batasan jujur: UI interaktif, Fabric canvas, ekspor PNG/SVG/PDF, dan CDN fabric.js/jsPDF
  (index.html baris 189-190, tanpa SRI) belum teruji; butuh browser interaktif.

## 3. gramener comicgen — BLOCKED (menunggu LFS)

- Upstream skill tidak punya folder `svg/` sama sekali; `.gitattributes`: `svg/** filter=lfs`.
- Di clone repos, file `svg/.../afraid.svg` hanya pointer LFS 129 B
  (`oid sha256:cf4f979f...`, size asli 2.264 B) — aset karakter belum diunduh di mana pun.
- Rendering karakter tidak mungkin tanpa aset; tidak ada install/unduh LFS dalam uji ini.
  Selain itu listing repo ini memicu pemberitahuan keamanan eksekusi sistem, jadi
  menjalankan/memuat isinya dihentikan. Status: BLOCKED menunggu unduh LFS + persetujuan lanjut.

## 4. Hainrixz open-carrusel — BLOCKED untuk app/AI; diagnostik statis PASS sebagian

- AI tidak dijalankan: butuh Claude CLI berbayar (chat route memasang `--allowedTools`
  Bash/WebFetch/Read dan `--max-budget-usd`); Claude CLI tidak ditemukan di PATH.
  `npm install` (Next 16 + Puppeteer/Chromium + Sharp) tidak dilakukan.
- Yang dijalankan aman: `node --check scripts/doctor.mjs` dan `scripts/setup.mjs` OK;
  `doctor.mjs` dibaca penuh (read-only, tanpa dependensi) lalu dijalankan dari salinan
  terisolasi `open-carrusel/doctor.mjs`.
- Hasil doctor (exit 1, `open-carrusel/doctor.log`): Node v24.22.1 OK, Port 3000 free,
  Claude CLI not found, node_modules missing, data files none seeded — 3 required checks failed.
  Ini bukti jujur app belum bisa jalan tanpa install + Claude CLI, bukan PASS app.

## 5. pr0h0 OpenManga — BLOCKED

- Butuh Docker (tidak ditemukan di mesin; tidak diinstall), Postgres 17 + Redis 7
  (docker-compose.yml), secret env (POSTGRES_PASSWORD, SESSION_SECRET,
  CREDENTIALS_ENCRYPTION_KEY, dll. dari .env.example — hanya nama kunci dibaca),
  dan BYOK AI. Sesuai batasan: tidak dijalankan sama sekali. Bukti statis saja.

## Ringkasan

| Aplikasi | Status | Bukti |
|---|---|---|
| instagram-carousel-skill | PASS (renderer); upload NOT RUN | 5 JPEG 1080x1350 + contact sheet + manifest warnings [] |
| wakuwaku | PASS sebagian (logika); Jest/browser NOT RUN | harness exit 0, panels JSON + PNG 623x885 |
| comicgen | BLOCKED | aset svg hanya pointer LFS; pemberitahuan keamanan eksekusi |
| open-carrusel | BLOCKED (app/AI); doctor jalan | doctor.log exit 1, 3 cek wajib gagal |
| OpenManga | BLOCKED | Docker/Postgres/Redis/BYOK tidak tersedia, tidak diinstall |
