# 14-RUNTIME-EXECUTION-REPORT.md

## Pembaruan uji runtime aman — 14 Desember 2026 (persetujuan Qulan)

Detail + bukti file: `~/workspace/jendral-visual-design/runtime-tests/README.md`.
Tanpa kredensial/API berbayar/unggah data/hooks/install paket; script dibaca sebelum dijalankan.

| Aplikasi | Status | Bukti ringkas |
|---|---|---|
| instagram-carousel-skill | **PASS** renderer; `upload_parts.py` NOT RUN (kredensial) | `python3 scripts/render_carousel.py carousel.json --out out/` exit 0; 5 JPEG 1080x1350, contact-sheet.png 1896x482, cover-grid.png 270x360, manifest `warnings: []`. Catatan: font `.ttf` TIDAK ada di upstream skill (hanya OFL) — font diambil dari clone repos ke folder uji agar fallback unduh tidak terpicu; salin `.ttf` ke upstream sebagai perbaikan |
| wakuwaku | **PASS sebagian** logika murni; Jest + browser interaktif NOT RUN | `node --check` 8 src + 6 tests OK; harness Node (page+templates, tanpa fabric/CDN) exit 0: 16 template valid dalam batas B5 1780x2530; `panels-manga-classic.json` + PNG 623x885 (render Pillow dari geometri wakuwaku, bukan Fabric) |
| gramener comicgen | **BLOCKED** menunggu LFS | upstream tanpa folder `svg/`; clone repos hanya pointer LFS 129 B; listing repo memicu pemberitahuan keamanan eksekusi sehingga pemuatan dihentikan |
| Hainrixz open-carrusel | **BLOCKED** app/AI; diagnostik jalan | AI butuh Claude CLI berbayar (tidak ada di PATH), Puppeteer/Next tidak diinstall; `doctor.mjs` read-only dijalankan terisolasi: exit 1, Node OK, Claude CLI/node_modules/data gagal |
| pr0h0 OpenManga | **BLOCKED** | Docker tidak ada dan tidak diinstall; butuh Postgres/Redis/secret/BYOK |

Bagian di bawah adalah laporan audit awal sebelum uji ini (status BLOCKED/NOT RUN saat itu).

## Laporan audit rinci terlampir

# Audit Repo Skill untuk Jendral Visual Design — Repo A, B, F

Tanggal audit: 14 Desember 2026 (Asia/Jakarta). Auditor: subagent audit repo skill.
Acuan: master prompt `JENDRAL_VISUAL_DESIGN_DIVISION_MUSE_AI_MASTER_PROMPT_0_ppal.md`
bagian A (arsitektur hierarkis Jendral), B (seluruh isi repo dipertahankan sebagai
kapabilitas), repo A/B/F (§3), dan metodologi audit (§4.1–4.5).
Inventaris file per file: `inventaris-repo-skill.csv` di folder yang sama
(113 file non-`.git`: repo A 56, repo B 45, repo F 12; kolom repo,path,jenis,
skill terkait,status adopsi usulan). File internal `.git/` (hooks sample, pack,
refs, dll.) tidak dimasukkan ke CSV karena bukan isi repo yang diadopsi, tetapi
keberadaannya dicatat: ketiga repo adalah clone git shallow dengan `.git/hooks/*.sample`
bawaan git (tidak dijalankan, sesuai larangan hooks).

## Batasan audit yang jujur (baca dulu)

1. **Uji runtime: BLOCKED untuk semua script.** Listing awal repo memicu pemberitahuan
   keamanan sistem (execution-risk check gagal pada hasil tool yang memuat isi repo).
   Konsekuensinya: tidak ada script yang dijalankan, tidak ada arsip yang diekstrak,
   tidak ada perintah git/package-manager di dalam repo, dan tidak ada file yang
   disalin ke PATH/konfigurasi. Audit dilanjutkan dengan **baca teks statis saja**.
   Jadi status uji: `render_carousel.py` **BLOCKED** (bukan PASS), `upload_parts.py`
   **NOT RUN** (butuh sesi upload WoopSocial/kredensial — memang di luar izin),
   repo A dan F tidak punya script lepas untuk diuji (**NOT RUN / tidak ada**).
   Klaim "renderer bekerja" hanya bersandar pada bukti tidak langsung: contoh output
   upstream (`examples/*/out/` slide JPG + manifest `warnings: []`) yang ikut ter-commit.
   Sebelum adopsi final, jalankan uji runtime di lingkungan terisolasi setelah
   persetujuan eksplisit Qulan/parent atas risiko eksekusi tersebut.
2. **`comic-strip-creator.skill` tidak diekstrak** (larangan ekstrak di atas + tanpa
   lisensi). Isi `SKILL.md` di dalamnya **belum dibaca langsung**; seluruh temuan repo F
   berasal dari `README.md` repo itu, yang mendokumentasikan pipeline-nya cukup rinci.
   Ini celah audit yang disengaja dan harus ditutup sebelum adopsi apa pun dari repo F.
3. Knowledge base repo A (35 file): file kunci dibaca penuh (INDEX, decision-framework,
   format-specs, carousels, production-and-tools) dan file Track B/fondasi lain dibaca
   sebagian (composition, brand-systems, imagery-and-icons, review-checklist);
   sisanya dipetakan dari routing table INDEX + struktur folder. Jangan sebut ini
   "full read" untuk ke-35 file; sebut "terpetakan utuh, terbaca sebagian".
4. Commit yang diaudit sesuai penugasan: A `c87ae4e`, B `00722be`, F `d26c345`.
   SHA tidak diverifikasi ulang lewat git (larangan perintah git di dalam repo di atas).

## Ringkasan eksekutif

| Repo | Skill utama | Subskill/agent/command | Lisensi (dari file) | Script | Evals/template/schema |
|---|---|---|---|---|---|
| A. ca-who-codes/ultimate.UIUX.design.skills | 1 (`ui-ux-pro`) | 4 agent + 6 command | **MIT**, Copyright (c) 2026 UI/UX Design Pro | tidak ada | 2 template brief; tanpa evals/schema |
| B. social-media-skills/instagram-carousel-skill | 1 (`instagram-carousel-skill` v1.0.1) | 0 (standalone) | **MIT**, Copyright (c) 2026 Frank Heijdenrijk; font SIL OFL 1.1 | 2 Python | 12 evals; schema JSON de facto di docstring+contoh; manifest output |
| F. benkohcc/comic-strip-creator | 1 (`comic-strip-creator`, di dalam arsip `.skill`) | 0 terlihat | **TIDAK ADA file LICENSE** → all rights reserved secara default | tidak ada file script (pipeline menyebut curl/Python reportlab+Pillow di dalam SKILL) | 3 PDF + 6 gambar contoh; tanpa evals/template terpisah |

Rekomendasi garis besar: A dan B **layak adopsi-adaptasi penuh** dengan atribusi MIT
(+ OFL untuk font B). F **jangan disalin** — hanya pola workflow-nya yang boleh
diimplementasikan ulang secara mandiri (clean-room) dan/atau minta izin/lisensi ke
pemilik repo; aset contoh (PDF/gambar) jangan masuk paket Jendral.

---

## Repo A — Design Pro / Ultimate UIUX Design Skills (`c87ae4e`)

URL kanonis (master prompt + plugin.json): https://github.com/ca-who-codes/ultimate.UIUX.design.skills
Plugin: `ui-ux-design-pro` v2.0.0 (`.claude-plugin/plugin.json`, marketplace
`ultimate-uiux-design-skills`). Bahasa: Markdown saja, tanpa kode executable,
tanpa dependensi runtime. Dua jalur distribusi: plugin Claude Code dan knowledge
base portabel (`AGENTS.md` + `knowledge/`).

### Lisensi persis

File `LICENSE`: **MIT License, Copyright (c) 2026 UI/UX Design Pro**, teks MIT
standar (izin pakai/salin/modifikasi/distribusi/sublisensi/jual; syarat: sertakan
copyright notice + permission notice di semua salinan/bagian substansial; tanpa garansi).
Implikasi: knowledge, agent, command, template boleh disalin/diaptasi ke paket Jendral
asalkan notice MIT ikut.

### Skill dan subskill (setiap yang ditemukan)

1. **`ui-ux-pro`** — `skills/ui-ux-pro/SKILL.md`.
   Deskripsi/trigger: "World-class design intelligence for building, reviewing, or
   improving any design artifact — interfaces AND visual/marketing collateral";
   trigger frasa "design a…", "build a UI for…", "make this look better",
   "review my interface", "create a landing page/dashboard/component",
   "set up a design system", "make a pitch deck/carousel/poster/flyer/email",
   "design a creative for…", "improve the UX".
   Dependensi: `knowledge/INDEX.md` + `01-principles/decision-framework.md` selalu;
   lalu file knowledge sesuai routing; penutup `05-quality/review-checklist.md`;
   agent/command di bawah. Tanpa script/tool eksternal wajib; produksi dirujuk ke
   `13-production/production-and-tools.md` (HTML→PNG/PDF, pptx, Express/Canva, Remotion).
2. **Agent `ui-designer`** — `agents/ui-designer.md`: desain screen/flow/component
   dari brief (hierarki, layout, token, states, motion) → spec buildable; pasangan
   frontend-implementer. Dependensi: INDEX, decision-framework, 06-patterns,
   02-foundations, 03-components, review-checklist.
3. **Agent `frontend-implementer`** — `agents/frontend-implementer.md`: bangun kode UI
   produksi (React+TS+Tailwind v4+shadcn/ui+Radix+Motion+Lucide, `cn()`+cva);
   dependensi 07-implementation/tech-stack+recipes+ecosystem. Catatan: ini subdivisi
   implementasi, bukan murni visual — di Jendral tempatkan sebagai pendukung, jangan
   jadikan komandan independen.
4. **Agent `visual-designer`** — `agents/visual-designer.md`: collateral fixed-canvas
   (deck, carousel, poster A4/A3, flyer, kartu nama, banner, email, infografik,
   brand kit). Dependensi: format-specs dulu, lalu playbook 09/10/11/12 + composition/
   imagery/brand-systems + production.
5. **Agent `design-reviewer`** — `agents/design-reviewer.md`: audit UI (kode/screenshot/
   halaman) → temuan 🔴/🟡/🟢 + fix eksak + sitasi file knowledge; target 5–15 temuan.
6. **Command `/ui-build`** — bangun screen end-to-end. **`/ui-review`** — audit via
   pendekatan design-reviewer. **`/design-system`** — token+primitif (palet OKLCH/hex
   light+dark, tipografi, spacing, radius, shadow, motion; output CSS `:root`/`.dark`
   + Tailwind v4 `@theme` + nama variabel shadcn). **`/make-deck`** — deck 16:9
   1920×1080, assertion-evidence title, body ~24–32pt min ~18pt, output pptx/HTML→PDF.
   **`/make-carousel`** — carousel IG/LinkedIn/TikTok 1080×1350, hook→value→CTA,
   ±6–10 slide, template konsisten **termasuk progress indicator "1/7"** (konflik
   dengan repo B, lihat Overlap). **`/make-creative`** — routing per jenis aset
   fixed-canvas; print CMYK+bleed 3mm@300DPI; email MJML/tabel HTML CSS inline.

### Aturan operasional penting

- Progressive disclosure: jangan muat semua knowledge; INDEX → decision-framework →
  file relevan → review-checklist selalu di akhir.
- Delapan non-negotiables: satu primary action/focal point; spacing 8pt
  (4/8/12/16/24/32/48/64); tipe min (web body 16px, slide ~24pt, email 14–16px,
  measure 45–75ch); kontras 4.5:1 teks / 3:1 besar-UI termasuk teks di atas gambar;
  antarmuka menangani 5 states (empty/loading/error/success/ideal); canvas
  fixed dikunci ukuran/bleed/color space sebelum desain; semantik HTML+focus+
  keyboard+alt text; motion hanya transform/opacity 150–300ms ease-out +
  `prefers-reduced-motion`; restraint (satu aksen, radii konsisten, whitespace).
- Brief kabur → pakai default opinionated dan **nyatakan asumsi**, jangan stall.
- Track B: kunci format dulu (`format-specs.md`: IG 1080×1350 4:5, story/reel
  1080×1920 safe zone ±250px, LinkedIn/X/TikTok/YouTube/FB/Pinterest/Threads,
  slide 1920×1080, A-series+bleed, kartu nama EU 85×55mm, email 600px <~100KB,
  video, PDF; sRGB layar vs CMYK print; PDF/X; peringatan spec platform berubah —
  verifikasi ad spec berbayar). Satu focal point, hierarki 60/30/10, grid/margin/
  safe area, rule of thirds, brand system (logo clear-space/min-size/varian,
  palet berperan 60-30-10, dua font berperan, motif), imagery (satu grade,
  scrim 40–60% gelap untuk teks putih, verifikasi kontras di piksel terburuk).
- Carousel versi A: cover ~70% usaha, hook 90–160px, satu ide/slide, body
  headline+15–35 kata, teks min efektif ~30–40px @1080, template terkunci
  (margin/header/footer/progress), swipe cue eksplisit + peek/continuity,
  6–8 slide sweet spot, CTA tunggal, handle di tiap slide, alt text per slide,
  produksi HTML→PNG.
- Produksi: HTML/CSS sebagai source-of-truth; metode A HTML→PNG (headless browser,
  deviceScaleFactor 2, tunggu `document.fonts.ready`), B HTML→PDF print
  (`@page` bleed, CMYK/PDF-X di prepress), C pptx programatik (teks tetap editable),
  D Express/Canva, E Remotion, F imagery/AI (cek lisensi stok/AI). Repo ini hanya
  craft visual; copy/strategi/distribusi milik layer marketing terpisah.
- Decision framework 10 gate: JTBD → one element (squint test) → hierarki
  (5-second test) → arketipe layout → token → states → responsive (320/768/1440,
  zoom 400%) → a11y → motion → self-review; triage add-vs-remove bias menghapus.

### Workflow

Orient (INDEX+framework) → pahami job/primary action → muat referensi relevan →
desain lalu bangun/produksi (Track A: hierarki→arketipe→token→komponen→states→
motion→responsive→a11y; Track B: canvas→focal point→komposisi→brand→imagery/type→
produksi) → self-review checklist → perbaiki yang gagal.

### Script, template, schema, evals

- Script: **tidak ada**. `recipes.md` berisi contoh kode copy-paste (belum diuji;
  perlakukan sebagai referensi, uji sebelum dipakai). Tidak ada hooks, tidak ada
  kredensial, tidak ada panggilan jaringan dari repo ini sendiri — risiko runtime nol;
  risiko hanya pada tool produksi yang dirujuk (browser headless, Canva/Express,
  Remotion) yang berada di luar repo.
- Template: `templates/design-brief.md` (interface) dan
  `templates/visual/creative-brief.md` (fixed-canvas), masing-masing dengan versi
  minimal; field kosong diisi default + asumsi dinyatakan.
- Schema/evals: tidak ada. QA berupa checklist Markdown (review-checklist 100+ poin
  menurut README; bagian terbaca mencakup hierarki, spacing, tipografi, warna,
  states, interaksi/motion, responsif, a11y, dst.).
- Knowledge 35 file dalam 13 seksi: 01 principles (2), 02 foundations (4: color,
  design-tokens, layout-spacing, typography), 03 components (4), 04 interaction (3),
  05 quality (4), 06 patterns (4), 07 implementation (3), 08 visual-composition (4),
  09 presentations (1), 10 social-creatives (2), 11 print-and-events (1),
  12 email-design (1), 13 production (1), + INDEX.

### Cacat/risiko repo A

- **Cross-reference rusak** di `decision-framework.md`: merujuk
  `../02-foundations/spacing.md` (aktual `layout-spacing.md`),
  `../06-motion/motion-principles.md`, `../05-accessibility/wcag.md`,
  `../04-components/` — folder-file itu tidak ada. Perbaiki saat adopsi.
- Rekomendasi stack/ecosystem (shadcn, Radix, Motion, Lucide, proyek pihak ketiga di
  README/ecosystem.md) adalah opini upstream; verifikasi lisensi/keaktifan tiap
  dependensi sebelum dijadikan standar Jendral. Nama merek benchmark
  (Linear/Stripe/Vercel/Raycast) hanya referensi rasa, bukan aset.
- Spec platform bertanggal 2025–2026; wajib verifikasi berkala.
- Trigger skill sangat luas ("any work where visual quality matters") — di Jendral
  harus dipersempit router-nya agar tidak menelan tugas divisi lain (mis. komik).


---

## Repo B — Instagram Carousel Skill (`00722be`)

URL kanonis: https://github.com/social-media-skills/instagram-carousel-skill
Satu skill standalone di `skills/instagram-carousel-skill/` + `gemini-extension.json`
(v1.0.0; SKILL.md metadata version 1.0.1, license MIT). Instalasi upstream via
`npx skills add`, ClawHub, `gh skill install`, Gemini extensions, atau zip rilis —
untuk Jendral cukup salin folder skill dengan atribusi.

### Lisensi persis

File `LICENSE`: **MIT License, Copyright (c) 2026 Frank Heijdenrijk**, teks MIT
standar yang sama seperti repo A. Font terpisah: `fonts/Inter.ttf` —
**SIL Open Font License 1.1**, Copyright 2020 The Inter Project Authors;
`fonts/InstrumentSerif-Regular.ttf` — **SIL OFL 1.1**, Copyright 2022 The
Instrument Serif Project Authors (teks OFL lengkap di `OFL-Inter.txt` /
`OFL-InstrumentSerif.txt`: boleh dipakai/dimodifikasi/redistribusi, tidak boleh
dijual sendiri, turunan tetap OFL, nama terdaftar tidak dipakai turunan).
Sertakan kedua file OFL bila font ikut paket. Brand contoh "plodd" dinyatakan
fiktif di README; tetap perlakukan aset contoh sebagai referensi, bukan brand Qulan.

### Skill (satu-satunya)

**`instagram-carousel-skill`** — `skills/instagram-carousel-skill/SKILL.md`.
Deskripsi: rencanakan/tulis/desain/posting carousel IG yang disimpan & dikirim,
untuk app/SaaS/produk/personal brand; pilih format terbukti, cover + slide 2 yang
berdiri sendiri, render JPEG 1080×1350 lokal (Python+Pillow, font open-source
terbundle, tanpa browser/API berbayar), alt text + caption keyword-first, posting
ke satu/banyak akun IG via WoopSocial setelah persetujuan, baca hasil kembali.
Trigger: "instagram carousel", "make a carousel", "carousel post", "carousel for
my app", "turn this into a carousel", "educational carousel", "swipe post",
"carousel template", "post a carousel to instagram".
Dependensi: Python 3.8+ + Pillow (wajib render), OpenCV opsional (peringatan teks
di wajah), font terbundle, 4 referensi, 2 script; WoopSocial MCP hanya untuk
posting/metrik (opsional — tanpa itu serahkan slide+caption+alt text).
Subskill/agent/command: **tidak ada**; format-format di bawah adalah template
konten di dalam satu skill, bukan skill terpisah.

### Aturan operasional penting

Empat komitmen: satu ide/slide terbaca di HP; native bukan templated (nama+handle
kecil, tanpa progress bar/nomor slide, logo hanya slide terakhir); tidak posting
tanpa "yes" eksplisit atas slide+caption+akun+jam persis; hanya hal nyata
(screenshot/foto/angka/pengalaman asli — dilarang mengarang hasil, review,
statistik, cerita orang pertama).

- Step 0 kenal akun: baca `brand.md`/`brand-profile.md`/README bila ada; jika tidak
  tanya 6 hal dalam satu pesan (topik+audiens spesifik, tujuan save/send/link,
  pengetahuan nyata, visual tersedia, nama/handle/avatar/warna brand, larangan klaim).
- Format per tujuan: saves = step-by-step/framework/listicle+recap (7–12);
  sends = myth-vs-fact/tweet-card/relatable list (6–10); trust = case study/
  before-after hanya bukti nyata (6–12); mood = photo story (5–10). Growth ≥7 slide;
  <5 menyia-nyiakan "second chance". Tulis **10 cover** (≤8 kata, maks 10; hasil/
  ketegangan bukan topik; spesifik; janji ditepati), pilih bersama user, sisanya ke
  `covers.md`. **Slide 2 = cover kedua** (IG bisa menampilkan ulang mulai slide 2).
- Tulis slide: headline ≤8 kata, body ≤30 (maks 45); `*kata*` aksen 1–3 kata,
  `~~kata~~` coret mitos; produk muncul sekali dekat akhir dengan screenshot asli;
  slide terakhir satu ask sesuai tujuan (send/save/komentar/link/keyword-DM hanya
  bila user menjawab manual); caption frasa pencarian di kata pertama + ≤5 hashtag
  spesifik; alt text satu kalimat/slide. Honesty check sebelum render.
- Render `carousel.json` → `python3 scripts/render_carousel.py carousel.json --out carousel/`:
  preset `editorial`/`notes`/`tweet` (light/dark; tweet hanya suara sendiri),
  11 tipe slide (`cover,text,step,list,myth,stat,tweet,photo,screenshot,beforeafter,cta`),
  1080×1350 JPEG (API), `"ratio":"3:4"` 1080×1440 manual saja, font Inter+Instrument
  Serif, tanpa emoji di slide. Output slide JPG + `contact-sheet.png` +
  `cover-grid.png` + `manifest.json` (byte size, alt, teks, warnings). Wajib buka
  tiap slide full-size + contact sheet, nilai cover dari cover-grid, perbaiki semua
  warning, lalu cek manual (cover berhenti di grid? slide 2 mandiri? satu ide?
  baris berakhir kata kuat? bangga diposting atas nama sendiri?).
- Posting WoopSocial: cek `social_accounts_list`; belum terhubung → beri satu jalur
  connect sesuai agent (gratis 2 akun) + `oauth_create_authorization`; upload per
  slide via sesi (`media_uploads_create_session` ukuran byte persis dari manifest →
  `upload_parts.py` → `media_uploads_complete_session`, poll sampai READY, jaga urutan
  media ID); `posts_validate` → tunjukkan contact sheet/caption/akun/jam+timezone →
  yes eksplisit → `posts_create` → `posts_get`; beri tahu yang tidak bisa diset
  WoopSocial (alt text per slide ditempel manual di app, kolaborator, musik).
  Multi-akun: tiap akun cover/varian sendiri, tidak pernah identik.
- Hasil 3–7 hari: `social_account_posts_list`, angka dengan tanggal koleksi,
  hilang = "not reported" bukan nol, per-post bukan per-slide; log ke `carousels.md`;
  matriks saves×shares menentukan format berikutnya. Jangan estimasi metrik.
- Edge: terlalu banyak isi → pecah dua carousel; >20 slide potong/pecah; tanpa warna
  brand pakai aksen preset; 3:4 jelaskan API menolak; health/money/legal tanpa janji
  hasil; sponsored ditandai paid partnership di app.
- Referensi: `carousel-formats.md` (8 format slide-by-slide: step-by-step 6–10,
  listicle 7–12, myth-vs-fact 6–10, framework 5–8, case study 8–12, before/after
  4–8, tweet-card 6–10, photo story 5–10; pola cover; ask terakhir; honesty check 6
  poin), `design-rules.md` (margin sisi 88/atas 100/bawah 120px, anchor teks 300px,
  skala tipe: cover serif 150–200/sans 130–150, headline 128/96 floor 72/64, body 54
  floor 40, step number 164, big number 280–340 wajib source, list 52 maks 7 item,
  tweet 60/cover 84 maks 280 char, nama/handle 22–26; anti-template; spec JSON),
  `instagram-2026.md` (maks 20 slide; API JPEG saja rasio 4:5–1.91:1 ≤8MB sRGB;
  grid 3:4 sejak Jan 2025; hashtag ≤5 Des 2025; musik tak bisa via API; sinyal
  Mosseri watch time/likes-per-reach/sends-per-reach Jan 2025; second chance;
  caption terindeks Google sejak Jul 2025; trial hanya Reels; **re-check tiap
  kuartal**), `woopsocial.md` (connect per agent, API key = password jangan
  ditempel/dicommit, allowlist `*.r2.cloudflarestorage.com`, skema post JSON,
  PUBLISH_NOW/SCHEDULE_FOR_LATER UTC/DRAFT, tidak ada edit — hapus+buat ulang).

### Workflow

Kenal akun → pilih format + 10 cover → tulis slide+caption+alt → honesty check →
render + review visual + perbaiki warning → (opsional) validasi & posting setelah
yes → baca metrik + log + keputusan format berikutnya.

### Script dan keamanan script (audit statis; tidak dijalankan)

1. **`scripts/render_carousel.py`** (±859 baris, dibaca penuh). Python 3.8+ + Pillow;
   OpenCV+numpy opsional diimpor malas di `faces()` dan kegagalannya ditelan
   (skip cek wajah). Render 2× lalu downscale LANCZOS; JPEG quality 92, subsampling 0.
   Perilaku: baca spec JSON, validasi longgar dengan `warn()` (bukan gagal) untuk
   preset/mode/ratio tak dikenal, headline >10 kata, body >45 kata, list >7,
   stat tanpa source, tweet >280 char, emoji dibuang, alt kosong, >20 slide,
   slide 1 bukan cover, teks tak muat di floor, teks di wajah (bila OpenCV ada);
   `sys.exit` untuk spec tanpa slide, tipe tak dikenal, gambar hilang, list tanpa
   items, photo/screenshot/beforeafter tanpa gambar. Tulis hanya ke folder `--out`
   (slide-*.jpg, contact-sheet.png, cover-grid.png, manifest.json berisi path
   absolut). Path gambar relatif terhadap file spec; path absolut diterima apa adanya.
   **Risiko/temuan:**
   - **Fallback unduh font dari jaringan**: bila font terbundle hilang,
     `font_path()` mengunduh dari `raw.githubusercontent.com/google/fonts/main/...`
     via `urllib.request.urlretrieve`, fallback `curl -sfL` via subprocess, lalu
     hanya memeriksa ukuran >10.000 byte — **tanpa checksum/signature**. Untuk
     Jendral: kunci font terbundle, matikan/ganti fallback ini dengan error jelas,
     atau verifikasi hash. Ini satu-satunya jalur jaringan script render.
   - `subprocess` hanya untuk curl font di atas; tidak ada shell=True, tidak ada
     eval/exec, tidak ada kredensial/env secret dibaca.
   - Input tidak dipercaya: JSON spec + gambar lokal; Pillow membuka gambar dari
     path spec — jalankan hanya pada spec/aset milik sendiri; dekompresi gambar
     raksasa bisa boros memori (render 2160×2700/2880 per slide).
   - Warning tidak menghentikan render — QA manusia/agent tetap wajib; manifest
     menyimpan path absolut mesin (contoh upstream membocorkan
     `/Users/fheijdenrijk/testing/...`) — jangan commit manifest mentah.
2. **`scripts/upload_parts.py`** (dibaca penuh, stdlib saja). Membaca `session.json`
   (`partSizeInBytes`, `partCount`, `parts[].partNumber/uploadUrl`), memvalidasi
   jumlah part terhadap ukuran file, lalu PUT byte file per part ke URL presigned
   (urllib, timeout 120s; fallback curl `-fsS -X PUT --data-binary @-` timeout 300s
   khusus error sertifikat). **Risiko:** URL tujuan sepenuhnya dari session.json —
   file sesi jahat bisa mengarahkan upload file apa pun yang ditunjuk argumen ke
   server mana pun; tidak ada allowlist host di script (dokumentasi menyebut
   `*.r2.cloudflarestorage.com`). Untuk Jendral: validasi skema https + host
   sebelum PUT, jangan pernah beri file selain slide hasil render, perlakukan
   session.json sebagai kredensial sementara (presigned URL = izin upload).
   Tidak membaca env/secret; tidak ada shell=True.
3. Tidak ada hooks, tidak ada instalasi otomatis; `pip install pillow` (dan opsional
   opencv-python) adalah langkah manual menurut README.

### Template/schema/evals/contoh

- Schema: tidak ada JSON Schema formal; kontrak de facto = docstring script +
  `design-rules.md` §Spec + dua contoh `carousel.json` (habit-rules editorial 9
  slide; tweet-cards 8 slide). Untuk Jendral buat JSON Schema eksplisit dari kontrak
  ini (theme preset/mode/accent/headline_font/name/handle/avatar/ratio/arrow;
  slides[] type + field per tipe + alt wajib).
- Evals: `evals/evals.json` 12 skenario (happy-path, not-connected,
  invented-results, too-many-words, three-by-four, twenty-five-slides,
  several-accounts, fake-tweet, emoji-on-slides, read-results, no-visuals,
  sponsored) dengan ekspektasi perilaku — layak jadi acceptance test subdivisi
  Social Media & Carousel.
- Contoh output upstream lengkap (slide JPG, contact sheet, cover grid, manifest
  warnings kosong) untuk kedua contoh — bukti tidak langsung renderer pernah jalan
  di mesin penulis, bukan bukti runtime di lingkungan Qulan.
- Konflik kepentingan yang dinyatakan terbuka: skill dipelihara Frank Heijdenrijk
  dan tim WoopSocial; README/referensi penuh tautan utm ke WoopSocial. Pisahkan
  modul posting sebagai opsional dan jangan jadikan WoopSocial satu-satunya jalur.

### Uji runtime

`render_carousel.py`: **BLOCKED** (pemberitahuan keamanan di awal laporan) —
padahal secara isi ia kandidat uji ringan yang aman (lokal, tanpa kredensial/biaya,
font terbundle) *setelah* fallback unduh font dipastikan tidak terpicu.
`upload_parts.py`: **NOT RUN** (butuh sesi WoopSocial). Evals: **NOT RUN**
(skenario prompt, bukan test executable).


---

## Repo F — Comic Strip Creator (`d26c345`)

URL kanonis: https://github.com/benkohcc/comic-strip-creator
Isi repo: `README.md`, `comic-strip-creator.skill` (arsip zip berisi
`comic-strip-creator/SKILL.md` menurut README), 3 PDF contoh
(`Count_It_Off_comic.pdf`, `the_stack_comic.pdf`, `the_tricky_level_comic.pdf`,
total ±27 MB), 6 gambar contoh di `images/`, `.gitignore`
(`.DS_Store`, `__pycache__/`, `venv/`, `contact*.jpg`, `render/`).

### Lisensi persis

**Tidak ada file LICENSE** (terkonfirmasi inventaris; README juga tidak menyebut
lisensi). Konsekuensi hukum default: **all rights reserved** — tidak ada izin
menyalin, memodifikasi, atau mendistribusikan SKILL.md, PDF, maupun gambar contoh
ke dalam paket Jendral. Yang boleh: membaca untuk memahami, mencatat provenance
(repo/commit/path), dan mengimplementasikan ulang *pola workflow* secara mandiri
dengan kata-kata dan struktur sendiri (ide/proses bukan ekspresi), atau meminta
izin tertulis/lisensi dari pemilik repo sebelum adopsi literal. Jangan klaim
kontennya sebagai milik Jendral.

### Skill (satu-satunya, dari README)

**`comic-strip-creator`** — di dalam `comic-strip-creator.skill` →
`comic-strip-creator/SKILL.md` (**belum dibaca langsung**, lihat Batasan).
Deskripsi: ubah ide cerita menjadi komik lengkap yang konsisten dan terbaca —
cover + halaman cerita, caption di halaman, speech bubble, SFX — lalu gabung jadi
satu PDF. Trigger: minta comic/comic book/comic strip/graphic novel/manga-style
story/storyboard-to-comic/illustrated story/picture book panel berurutan, genre/
gaya/audiens apa pun; frasa "generate the comic", "make this into a comic",
"illustrate this story"; dari nol, dari prosa yang ada, atau dunia/tema mapan.
Dependensi (keras, terikat provider):
- **Higgsfield MCP connector** dengan tool `generate_image_batch`, `jobs_wait`,
  `show_generation_by_ids`, `show_reference_elements`;
- **kredit Higgsfield** (±15 image jobs untuk run 10 halaman: referensi + halaman);
- environment eksekusi kode dengan akses jaringan (`curl`) + Python `reportlab`
  dan `Pillow` (contact sheet + merge PDF);
- **PDF skill terbundle** di `/mnt/skills/public/pdf/SKILL.md` (path lingkungan
  Claude penulis — tidak portabel apa adanya).
Preflight memverifikasi semua ini sebelum generate; bila kurang, kirim yang bisa
(mis. script+storyboard saja) dan sebut dependensi yang harus diaktifkan.
Subskill/agent/command/template/schema/evals terpisah: **tidak ada di repo**.

### Aturan operasional & workflow (menurut README)

Pipeline: `Preflight → Phase 0 → Phase 1 → [Gate 1: approval] → Phase 2 →
Phase 3 → Phase 4 → Phase 4.5 → Phase 5`. **Reference-first non-negotiable**:
generate halaman langsung dari prosa = karakter inkonsisten + teks di gambar
terlalu sedikit.

1. Preflight: konfirmasi tool Higgsfield, kredit, environment, PDF skill.
2. Phase 0 Story & creative direction: logline, beats, cast 3–5 karakter, audiens/
   tone, gaya seni, palet bernama + hex. Tiap karakter: atribut **hard** (kostum,
   warna, props, motif — terbawa reference element) vs **soft** (usia, build, warna
   mata, rambut — tidak terbawa andal, wajib diulang di tiap prompt halaman).
3. Phase 1 Page scripts: semua caption/dialog/thought bubble/SFX ditulis verbatim
   panel-per-panel **sebelum** gambar apa pun; halaman rawan drift ditandai
   (kostum tertutup/berubah, setting menyiratkan demografi bertentangan).
4. **Gate 1 storyboard approval (hard stop)**: file storyboard ditulis &
   dipresentasikan; tidak ada generate sebelum persetujuan eksplisit karena setelah
   ini kredit terbakar; kekhawatiran hak IP yang sudah ada diangkat di sini.
5. Phase 2 Reference sheets: satu batch — master style sheet, satu character sheet
   per karakter (semua alternate look), environment sheets; user review dulu.
6. Phase 3 Save as elements: sheet disetujui → Higgsfield reference element; ID dicatat.
7. Phase 4 Page generation: batch maks 12; prompt diawali style anchor, placeholder
   `<<<element-id>>>`, descriptor soft tiap karakter, teks script verbatim lengkap;
   halaman terflag dapat priority line + contrast anchor + negative prompt.
8. Phase 4.5 Drift check: semua halaman di-tile jadi satu contact sheet, inspeksi
   usia/build/warna mata/rambut/motif; halaman drift di-regenerate selektif dengan
   perlakuan flagged-page (reference sheet tidak dibangun ulang).
9. Phase 5 PDF merge: halaman diunduh, konversi JPEG ~quality 88, satu halaman PDF
   per halaman komik pada aspek native, simpan `<title>_comic.pdf` di
   `/mnt/user-data/outputs/` (path lingkungan penulis).

Default: 10 gambar/pass (1 cover + 9 halaman), model `nano_banana_pro`, reference
sheet 16:9, halaman portrait 2:3, action spread 3:2, 3–5 panel/halaman portrait,
1 splash untuk reveal, maks 12 request/batch, buku panjang multi-batch dengan
element yang sama. Iterasi: perbaiki reference/anchor untuk inkonsistensi gaya;
ulang descriptor+contrast anchor+negative untuk drift soft-attribute; rescript
lebih padat bila teks kurang; regenerate satu halaman saja bila satu yang salah;
ganti tone/gaya/jumlah halaman dengan reuse element.

Contoh output membuktikan rentang gaya: *The Tricky Level* (all-ages, neon vector),
*The Stack* (dewasa/profesional, western full-color), *Count It Off* (YA, manga
B&W screentone) — karakter utama mempertahankan desain/motif/usia cover→akhir dan
tiap halaman cukup teks untuk diikuti tanpa gambar.

### Script dan keamanan

Tidak ada file script di repo; langkah eksekusi (curl unduh halaman, Python
reportlab+Pillow contact sheet/PDF) hidup di dalam SKILL.md yang belum dibaca —
**keamanannya belum dapat dinilai**. Risiko yang sudah terlihat dari README:
ketergantungan kredit berbayar Higgsfield (biaya per run), unduhan jaringan via
curl, path absolut lingkungan penulis (`/mnt/user-data/outputs/`,
`/mnt/skills/public/pdf/SKILL.md`), dan model spesifik `nano_banana_pro`.
Untuk Jendral: pisahkan workflow generik (preflight, hard/soft attributes,
script-verbatim-dulu, gate persetujuan sebelum biaya, reference sheet, drift
check contact sheet, regenerasi selektif, merge PDF) dari adapter provider
(Higgsfield element ID, batch API, model) agar bisa diganti image generator lain
yang tersedia bagi Qulan, dengan gate biaya eksplisit.

### Uji runtime

**NOT RUN** — tidak ada script lepas; menjalankan pipeline butuh kredensial/kredit
Higgsfield (dilarang API berbayar dalam penugasan) dan SKILL.md belum terbaca.

---

## Overlap dan konflik antar-repo

1. **Carousel A vs B (konflik nyata, harus direkonsiliasi di Jendral):**
   A (`carousels.md`, `/make-carousel`) menganjurkan template terkunci dengan
   progress bar/index "03/07", footer handle tiap slide, swipe cue eksplisit,
   6–8 slide, produksi HTML→PNG. B secara eksplisit **melarang** progress bar/
   nomor slide/logo tiap slide sebagai "template look", hanya header nama+handle
   kecil + panah kecil di cover, 7–12 slide untuk growth, render Pillow JSON.
   Keduanya sepakat: 1080×1350, satu ide/slide, cover penentu, CTA tunggal,
   alt text, kontras 4.5:1. Usulan Jendral: jadikan B standar produksi carousel IG
   (ada renderer+evals), A sebagai referensi desain umum/multi-platform
   (LinkedIn/TikTok) dan QA; catat pilihan gaya chrome sebagai keputusan brand
   per proyek, bukan dua aturan bertabrakan.
2. **Fondasi visual bersama:** tipografi/warna/spacing/kontras A menjadi rulebook
   lintas subdivisi; skala tipe carousel B adalah instansiasi spesifiknya
   (floor body 40px B lebih ketat dari min efektif 30–40px A — pakai yang ketat).
3. **Contact sheet sebagai QA:** B (contact sheet + cover grid) dan F (contact
   sheet drift check) memakai pola sama — jadikan pola QA standar Jendral untuk
   output multi-halaman/slide.
4. **Approval gate sebelum biaya/publikasi:** B (yes sebelum posting) dan F
   (Gate 1 sebelum kredit) sejalan — jadikan aturan global Jendral.
5. **Kejujuran klaim:** honesty check B melengkapi QA A; untuk komik F, padanannya
   adalah cek hak IP di Gate 1. Gabungkan sebagai checklist pra-produksi.
6. **Komik vs carousel:** keduanya narasi berbingkai; A bahkan menyebut carousel
   "closer to a deck or a comic strip". Bedakan routing: carousel = konten
   save/send IG; komik = cerita panel dengan karakter konsisten + PDF.
7. **Produksi:** A HTML-as-source vs B Pillow-JSON vs F image-gen+PDF — tiga
   engine berbeda; pertahankan sebagai modul terpisah per subdivisi sesuai
   mandat master prompt, jangan dilebur jadi satu aplikasi.

## Usulan penempatan di arsitektur Jendral (master prompt bagian A)

- Divisi Visual Design → Subdivisi Graphic & Brand Design: `ui-ux-pro` Track B
  (visual-designer, /make-creative, /make-deck, knowledge 08/09/11/12/13, template
  creative-brief) + fondasi 01/02/05 bersama.
- Subdivisi Social Media & Carousel: `instagram-carousel-skill` utuh (skill,
  referensi, script, font OFL, evals) + `carousels.md`/`social-posts.md` A sebagai
  referensi pendamping; modul WoopSocial opsional terpisah.
- Subdivisi Comic, Manga & Webtoon: pola workflow F hasil implementasi ulang
  mandiri (tanpa menyalin teks/aset) + adapter provider yang dipilih Qulan.
- Subdivisi Print Production & Visual QA: format-specs, print-posters,
  production-and-tools, review-checklist, design-reviewer (diperluas ke aset
  fixed-canvas), pola contact-sheet B/F.
- Pendukung antarmuka (bila Jendral membutuhkannya): ui-designer,
  frontend-implementer, /ui-build, /ui-review, /design-system, knowledge
  03/04/06/07 — jangan biarkan trigger luasnya menelan tugas visual/komik.
- Setiap modul adopsi wajib `SOURCE.md`/metadata provenance: repo, commit
  (A c87ae4e, B 00722be, F d26c345), path sumber, lisensi, perubahan.

## Risiko & tindak lanjut prioritas

1. **Lisensi F (tinggi):** tanpa LICENSE — jangan salin SKILL.md/PDF/gambar;
   minta izin pemilik atau clean-room. SKILL.md F juga belum terbaca (arsip tidak
   diekstrak) — audit F belum utuh sampai izin/akses baca yang aman diperoleh.
2. **Runtime belum terverifikasi (sedang):** renderer B BLOCKED oleh pemberitahuan
   keamanan eksekusi; uji di sandbox terisolasi setelah persetujuan eksplisit,
   dengan fixture dua contoh `carousel.json`, periksa dimensi JPEG, manifest,
   warnings, dan pastikan fallback unduh font tidak terpicu (font terbundle ada).
3. **Keamanan script B (sedang):** fallback unduh font tanpa checksum;
   `upload_parts.py` PUT ke URL dari session.json tanpa allowlist host.
   Perbaiki keduanya saat adopsi (error bila font hilang / verifikasi hash;
   validasi https+host r2 sebelum upload).
4. **Ketergantungan provider & biaya (sedang):** WoopSocial (B, konflik
   kepentingan penulis) dan Higgsfield+kredit+model spesifik (F). Jadikan adapter
   opsional dengan gate persetujuan/biaya; jalur manual selalu tersedia.
5. **Kedaluwarsa spec platform (rendah-sedang):** format-specs A (2025–2026) dan
   instagram-2026 B wajib re-check berkala (B sendiri bilang tiap kuartal).
6. **Cacat internal A (rendah):** cross-reference rusak di decision-framework;
   trigger skill terlalu luas untuk router Jendral.
7. **Privasi contoh (rendah):** manifest contoh B memuat path absolut mesin
   penulis; jangan commit manifest hasil render mentah.

## Status uji ringkas

| Objek | Status | Alasan |
|---|---|---|
| A: skill/agent/command/knowledge | NOT RUN (tidak ada executable) | repo Markdown murni; validasi = baca statis |
| B: `render_carousel.py` | **BLOCKED** | pemberitahuan keamanan eksekusi; belum dijalankan |
| B: `upload_parts.py` | NOT RUN | butuh sesi WoopSocial/kredensial |
| B: evals 12 skenario | NOT RUN | skenario prompt, bukan test executable |
| F: pipeline comic-strip-creator | NOT RUN | SKILL.md belum terbaca; butuh kredit Higgsfield |


# Audit Repo Aplikasi — Open Carrusel & Wakuwaku

Untuk skill **Jendral Visual Design Division** Qulan. Mengacu master prompt
`JENDRAL_VISUAL_DESIGN_DIVISION_MUSE_AI_MASTER_PROMPT_0_ppal.md` §3C (Open
Carrusel), §3D (Wakuwaku), §4 metodologi, §11 hardware (Windows, RAM 4 GB,
storage terbatas, open source/biaya rendah), §12 lisensi/keamanan.

- Tanggal audit: 14 Desember 2026 (Asia/Jakarta)
- Metode: **inspeksi statis utuh** — semua file di luar `.git/` diinventaris
  dan source dibaca/digrep; klaim README diverifikasi ke source, bukan
  diterima apa adanya. Inventaris per file:
  `inventaris-repo-aplikasi.csv` (116 baris file).
- Commit sesuai penugasan: `Hainrixz/open-carrusel` **ee3c137**,
  `izag8216/wakuwaku` **e68cbfe**. Commit tidak diverifikasi ulang lewat git
  di dalam repo (lihat status uji di bawah).
- **Uji runtime: NOT RUN untuk kedua repo** (detail §5). Tidak ada
  install/build/test/dev-server yang dijalankan, tidak ada kredensial/layanan
  berbayar dipakai. Semua temuan fitur di bawah adalah "ada di source",
  bukan "terbukti jalan".

## 0. Ringkasan eksekutif

| Aspek | Open Carrusel (ee3c137) | Wakuwaku (e68cbfe) |
|---|---|---|
| Jenis | App web lokal Next.js 16 + React 19 + TS: editor carousel Instagram berbasis chat AI | SPA browser vanilla JS: editor layout panel manga (Fabric.js canvas) |
| File / ukuran (excl. `.git`) | 92 file, 808.684 B (~790 KiB); lockfile 306 KiB sendiri | 24 file, 235.559 B (~230 KiB); lockfile 166 KiB sendiri |
| Kode | 71 file ts/tsx/js/mjs/css/html, ±6.423 baris | 8 modul `src/*.js` + `index.html`; total kode+test ±1.908 baris |
| AI | **Ya, inti produk**: spawn **Claude CLI** lokal sebagai subprocess; tanpa CLI, chat mati (503) | **Tidak ada AI sama sekali** |
| API key di repo | Tidak ada. Hanya env `CLAUDE_CLI_PATH`. Auth/biaya lewat akun Claude Code pengguna | Tidak ada |
| Biaya jalan | Berpotensi berbayar: langganan/API Claude pengguna; kode memasang `--max-budget-usd 1.00` **per pesan** | Gratis; hanya butuh internet untuk CDN Fabric/jsPDF saat load |
| Storage | JSON file `data/*.json` + `public/uploads/` + cache font + localStorage chat | localStorage autosave + file proyek JSON unduhan |
| Export | PNG per slide (1080×1080/1350/1920) dibundel ZIP, via Puppeteer/Chromium + Sharp | PNG 2×, SVG (Fabric), PDF raster (jsPDF), JSON proyek |
| Lisensi | **MIT** © 2026 Enrique Rocha + Open Carrusel Contributors, **plus NOTICE watermark** yang mewajibkan mempertahankan notice/copyright/kredit terlihat | **MIT** © 2026 izag8216; **THIRD_PARTY_LICENSES.md**: Fabric.js 5.3.1 MIT, jsPDF 2.5.1 MIT |
| Test | **Tidak ada test sama sekali** (tidak ada script test) | 5 file test Jest, 36 test, mock Fabric (app/canvas/toolbar tidak ditest) |
| RAM 4 GB | **Berat/berisiko**: Next dev + Chromium Puppeteer (~300 MB unduhan menurut README/setup) + export konkurensi 3 + subprocess Claude | **Ringan**: browser saja; tapi canvas B5/A4 besar dan PNG 2× bisa berat sesaat |
| Risiko terbesar | Tanpa auth + AI diberi tool `Bash/WebFetch/Read` → jangan pernah diekspos ke LAN/internet; path traversal; HTML slide dieksekusi saat export | Gambar impor **tidak ikut tersimpan** (proyek/autosave/undo kehilangan gambar); CDN tanpa SRI; PDF bukan vektor |

**Rekomendasi adopsi untuk Jendral (ringkas):** Wakuwaku = kandidat adopsi
konsep+template layout panel (MIT bersih, ringan, tanpa AI/biaya) dengan
perbaikan storage gambar. Open Carrusel = adopsi **pola** (slide HTML sebagai
kontrak render, system prompt carousel, brand/template/preset, safe-zone,
export PNG eksak) — **jangan** adopsi app utuh sebagai dependensi runtime di
RAM 4 GB dan jangan warisi model keamanan subprocess-Bash-nya; AI-nya terikat
Claude CLI berbayar, bukan API generik.

---

## 1. Open Carrusel — `Hainrixz/open-carrusel` @ ee3c137

### 1.1 Identitas & provenance (temuan penting)

- `package.json`: name `open-carrusel`, version `0.1.0`, `private: true`,
  `engines.node >=20`, author **Enrique Rocha (@soyenriquerocha)**,
  `repository.url` menunjuk **`soyenriquerocha/open-carrusel`** — bukan
  Hainrixz. Jadi salinan ini adalah versi/fork Enrique Rocha.
- Hampir semua source berheader
  `Portions Copyright (c) 2026 Enrique Rocha … SPDX-License-Identifier: MIT`
  + `id: er-00809c4b`. `NOTICE` berbahasa Spanyol menyebut dirinya
  "marca-agua" (watermark), memuat id yang sama plus karakter tak terlihat,
  dan mewajibkan mempertahankan notice, copyright, dan **kredit terlihat**
  ke autor asli bila meredistribusi/memodifikasi/menerbitkan turunan.
- Konsekuensi: atribusi **wajib**, bertentangan dengan README baris terakhir
  "Attribution appreciated, never required" — README salah di titik ini;
  LICENSE+NOTICE yang berlaku.

### 1.2 Arsitektur nyata (dari source)

```
Browser (React, localhost:3000)
 ├─ Dashboard src/app/page.tsx — daftar carousel, tab template, brand setup
 ├─ Editor src/app/carousel/[id]/page.tsx — chat kiri, preview tengah,
 │   filmstrip bawah (drag-reorder @dnd-kit), caption, safe-zone, fullscreen
 └─ SlideRenderer: <iframe sandbox="" srcDoc=wrapSlideHtml(html)>
        │ fetch /api/*
Next.js API routes (src/app/api/**, 21 route file)
 ├─ CRUD: carousels, slides (+undo, reorder), caption, duplicate,
 │   references, brand, templates (+use), style-presets, staged-actions,
 │   fonts, upload, chat/check
 ├─ POST /api/chat → spawn Claude CLI (-p, stream-json) → SSE ke browser;
 │   Claude menulis slide dengan curl ke API lokal (tool Bash)
 └─ POST /api/carousels/[id]/export → Puppeteer screenshot tiap slide
     → Sharp sRGB → archiver ZIP → response unduhan
Storage: data/*.json (brand, carousels, templates, style-presets,
 staged-actions) via src/lib/data.ts; public/uploads/ (gambar+font);
 data/.font-cache/; localStorage (riwayat+session chat per carousel)
```

Kontrak render tunggal: slide disimpan sebagai **HTML body-level**;
`wrapSlideHtml()` (`src/lib/slide-html.ts`) membungkusnya jadi dokumen penuh
berdimensi eksak untuk preview iframe **dan** export Puppeteer. Ini pola
paling berharga untuk diadopsi Jendral.

### 1.3 Fitur nyata dari source

- **Carousel**: maks **20 slide** (`MAX_SLIDES=20`; CLAUDE.md bilang 10 —
  basi), rasio `1:1` 1080×1080, `4:5` 1080×1350, `9:16` 1080×1920
  (`src/types/carousel.ts`). CRUD, duplikat, ganti rasio, hapus (konfirmasi).
- **Slide**: tambah/ubah/hapus/reorder drag-and-drop, **undo per slide**
  dari `previousVersions` (maks 5 versi lama/slide). **Tidak ada editor
  visual drag elemen** — mengedit slide = lewat chat AI atau API; preview
  iframe `pointerEvents:none`. Klaim master prompt "slide editing dan
  drag-and-drop" hanya benar untuk urutan slide.
- **Brand**: nama, 5 warna, font heading/body (daftar 40 Google Fonts di
  `api/fonts/route.ts`), logo upload, style keywords, `customFonts`
  (tipe ada; UI upload font khusus tidak ditemukan — upload font hanya
  lewat endpoint generik). Brand diinjeksi ke system prompt tiap chat.
- **Template**: simpan carousel jadi template, galeri, pakai (jadi carousel
  baru), hapus. Template awal kosong (seed `[]`) — tidak ada template bawaan.
- **Style preset**: CRUD API + diinjeksi ke prompt bila `stylePresetId`
  dikirim, **tetapi tidak ada UI pemilihnya** dan `ChatPanel` tidak pernah
  mengirim `stylePresetId`. Fitur setengah jadi; hanya terjangkau via API/AI
  (`POST /api/style-presets` diajarkan di system prompt).
- **Staged actions**: API CRUD status pending/approved/executed/failed/
  rejected untuk tipe `export_png`, **tanpa UI dan tanpa executor** — kode
  yatim, `autoExecute` tidak berarti apa-apa.
- **Caption+hashtag**: panel caption manual + AI diajarkan menyimpannya via
  API. Tidak ada posting ke Instagram.
- **Reference images**: upload → disimpan `public/uploads/`, path absolut
  dicatat, system prompt menyuruh Claude `Read` gambar itu untuk meniru gaya.
- **Safe-zone overlay** Instagram, fullscreen preview, filmstrip thumbnail.
- **Slash command Claude Code** `.claude/commands/{start,stop,reset,doctor}.md`
  dan `scripts/{setup,doctor}.mjs` — perkakas bootstrap, bukan fitur app.
  `reset.md` menghapus data (dengan konfirmasi AskUserQuestion).

### 1.4 AI integration, API key, biaya

- **Bukan API Anthropic langsung.** `src/app/api/chat/route.ts` men-spawn
  binary **Claude CLI** yang sudah terpasang & terautentikasi di mesin
  pengguna: argumen `-p <message> --output-format stream-json
  --include-partial-messages --verbose --append-system-prompt <prompt>
  --allowedTools Bash --allowedTools WebFetch --allowedTools Read
  --max-budget-usd 1.00 --name carrusel-chat` (+`--resume <sessionId>`).
  Output di-parse per baris JSON, diteruskan sebagai SSE token/result/done.
- **Tidak ada API key di repo/env app.** Satu-satunya env: `CLAUDE_CLI_PATH`
  (opsional; deteksi otomatis kandidat path Windows/macOS/Linux +
  `which/where claude` di `src/lib/claude-path.ts`). Kredensial Claude
  dikelola CLI itu sendiri di luar repo.
- **Biaya**: mengikuti akun Claude Code pengguna (langganan atau API yang
  terhubung ke CLI). Plafon kode: **US$1,00 per pesan**; tidak ada plafon
  harian/total dan tidak ada rate-limit, jadi pesan berulang = biaya
  berulang. Klaim README "No subscriptions" **menyesatkan** untuk fitur AI.
- Tanpa Claude CLI: `/api/chat` → 503, UI menampilkan petunjuk install;
  dashboard/editor/export slide statis tetap jalan menurut README+source
  (tetapi membuat slide tanpa AI praktis hanya via API langsung).
- System prompt (`src/lib/chat-system-prompt.ts`, ±174 baris) adalah aset
  pengetahuan utama: mode otonom (topik/URL/teks/referensi), arc 8 slide
  hook→setup→value→summary→CTA, aturan HTML slide, tipografi (hook 64–96px
  maks 8 kata; heading 36–48; body 24–28; maks 2 font), kontras >4.5:1,
  padding 60–80px, satu pesan/slide, safe area tengah 80%, swipe indicator,
  3 varian hook, caption 150–300 char + 20–30 hashtag bertingkat.
  Kelemahan: URL API di prompt **hardcode `http://localhost:3000`** —
  menjalankan di port lain (fitur `/start [port]`) membuat curl AI salah alamat.
- Batas pesan 10.000 char; timeout subprocess 480 detik, padahal
  `maxDuration=300` — tidak konsisten.

### 1.5 Storage

- `data/brand.json`, `carousels.json`, `templates.json`,
  `style-presets.json`, `staged-actions.json` (di-seed `scripts/setup.mjs`;
  `data/` + `public/uploads/` di-gitignore). Tulis atomik tmp+rename dengan
  `async-mutex` **per file saat menulis saja** — siklus baca-ubah-tulis di
  `src/lib/*.ts` tidak terkunci utuh, jadi dua request bersamaan bisa saling
  menimpa (lost update). File `.tmp` bernama tetap juga rawan antar-proses.
- Upload gambar/font ke `public/uploads/` (+`fonts/`), nama acak
  `generateId()`. Menghapus carousel **tidak** menghapus file upload-nya
  (orphan menumpuk). `data/exports/` dibuat setup tetapi export tidak pernah
  disimpan ke sana (ZIP langsung di-stream) — README basi di titik ini.
- Chat history + session id di **localStorage browser**, bukan server.

### 1.6 Export

- `POST /api/carousels/[id]/export`: semua slide → PNG eksak dimensi rasio
  (deviceScaleFactor 1) via Puppeteer headless (`--no-sandbox
  --disable-setuid-sandbox --disable-gpu`), font Google di-inline base64
  (fetch + cache `data/.font-cache/`), gambar `/uploads/` di-inline data URI,
  Sharp memaksa sRGB, konkurensi **3 slide**, browser singleton di-restart
  tiap 50 export, hasil ZIP `slide-1.png…` (archiver level 5).
- Hanya PNG-in-ZIP. Tidak ada JPG/WebP/PDF/SVG, tidak ada export per slide
  dari UI, caption/hashtag tidak ikut ZIP.

### 1.7 Keamanan (temuan statis, urut risiko)

1. **Tanpa autentikasi/otorisasi/CSRF/rate-limit di semua route.**
   Desainnya single-user localhost; bila port terekspos ke LAN/internet,
   siapa pun bisa CRUD semua data, upload, dan memicu chat AI berbayar.
2. **AI diberi `Bash` tanpa batas perintah** (plus `WebFetch`, `Read`),
   cwd = root repo. Prompt injection dari URL yang di-fetch, gambar
   referensi, nama brand/carousel, atau isi slide dapat mengarahkan AI
   menjalankan perintah arbitrer sebagai pengguna OS. Ini risiko desain
   terbesar untuk diwarisi Jendral.
3. **Path traversal referensi**: `api/carousels/[id]/references` membentuk
   `absPath = resolve(cwd,"public",url)` tanpa cek containment — `url`
   berisi `../` menunjuk file di luar `public/`, lalu path itu dimasukkan
   ke system prompt untuk di-`Read` Claude. Jalur baca file arbitrer via AI.
4. **Path traversal export**: `inlineImages()` `path.join(public, imgPath)`
   untuk `/uploads/...` dari HTML slide tanpa containment; file di luar
   uploads bisa terbaca dan ter-inline base64 ke dokumen export.
5. **HTML slide tak disanitasi dieksekusi saat export**: preview aman
   (`sandbox=""`), tetapi Puppeteer `page.setContent()` menjalankan
   JavaScript slide di Chromium `--no-sandbox` tanpa CSP dokumen — script
   slide bisa request jaringan/localhost saat export. Aturan prompt
   "NO JavaScript" hanya instruksi ke AI, bukan penegakan.
6. **Cache font**: nama family dari HTML hanya mengganti spasi jadi `-`
   sebelum jadi nama file cache — family mengandung `/`/`..` berpotensi
   traversal tulis `.css`.
7. Upload relatif baik: maks 10 MB, magic-byte PNG/JPG/WebP/WOFF2/TTF,
   SVG ditolak eksplisit, gambar di-re-encode Sharp (strip EXIF, maks
   1080px, PNG). Celah: WebP hanya cek header RIFF (WAV/AVI lolos cek awal,
   lalu gagal di Sharp), font disimpan mentah, tidak ada batas dimensi
   piksel sebelum decode (decompression bomb dibatasi 10 MB saja).
8. CSP di `next.config.ts` ada, tetapi `script-src 'unsafe-inline'
   'unsafe-eval'`, `img-src https:` (pixel tracking dari HTML slide di
   preview tetap mungkin walau script diblokir sandbox).
9. Spawn memakai array argumen (bukan shell) + `cross-spawn` untuk shim
   Windows — tidak ada shell injection dari pesan/sessionId. Stderr
   subprocess dikembalikan ke klien pada error (info leak lokal, ringan).
10. Google Fonts = network call nyata (preview + export) selain Anthropic;
    klaim README "only network call is Claude" tidak akurat. Font yang
    gagal di-fetch diam-diam fallback — hasil export bisa beda dari preview.

### 1.8 Dependency & ukuran

- Runtime (16): next 16.2.3, react/react-dom 19.2.4, puppeteer 24.40.0,
  sharp 0.34.5, archiver 7.0.1, @dnd-kit core/sortable, @radix-ui
  dialog/slot, lucide-react 1.8.0, async-mutex, cross-spawn, clsx,
  class-variance-authority, tailwind-merge. Dev (10): tailwindcss 4.2.2,
  typescript 5.9.3, eslint 9.39.4, @types/*, dll.
- Lockfile: 611 entri paket. Lisensi terdeklarasi di lockfile: MIT 478,
  Apache-2.0 47, ISC 34, MPL-2.0 13, LGPL-3.0-or-later 10 (+kombinasi
  Apache/LGPL 4), BSD-2 10, BSD-3 5, BlueOak-1.0.0 5, Python-2.0 1,
  CC-BY-4.0 1, CC0-1.0 1, 0BSD 1. (Komponen LGPL/MPL umumnya dari rantai
  Sharp/libvips & tooling — redistribusi app utuh wajib membawa notice
  masing-masing; ini alasan tambahan mengadopsi pola, bukan app utuh.)
- `hasInstallScript`: puppeteer (unduh Chromium ~300 MB menurut
  README/setup), sharp, unrs-resolver. Storage terpasang jauh lebih besar
  dari repo 790 KiB.
- **RAM 4 GB / Windows**: Node ≥20 + Next dev server + browser pengguna +
  Chromium Puppeteer (3 halaman konkuren saat export) + subprocess Claude
  CLI bersamaan adalah beban paling berat dari 7 repo untuk kelas aplikasi
  ini. Klasifikasi §11: Node.js + browser + API berbayar (Claude) +
  network (Anthropic, Google Fonts) + storage besar. Alternatif ringan:
  ambil kontrak HTML-slide + prompt + export PNG satu-satu (konkurensi 1)
  di engine Jendral sendiri; jangan jalankan Next+Puppeteer+Claude CLI
  bertiga di mesin target.

---

## 2. Wakuwaku — `izag8216/wakuwaku` @ e68cbfe

### 2.1 Identitas & arsitektur

- `package.json`: `wakuwaku` 1.0.0, author izag8216, MIT, `main: index.html`.
  **Runtime tanpa build dan tanpa npm dependency**: `index.html` memuat
  Fabric.js 5.3.1 + jsPDF 2.5.1 dari **cdnjs**, lalu 8 modul global IIFE
  berurutan: `page, panel, canvas, templates, exporter, storage, toolbar,
  app`. Urutan load adalah kontrak implisit (tidak ada module system).
- DevDependency hanya untuk test: jest 29.7.0, jest-environment-jsdom,
  canvas 2.11.2 (native, `hasInstallScript`). Lockfile 375 entri, **tanpa
  field license** (374 paket `(none)`) — lisensi dev-dep tidak bisa
  diaudit dari lockfile; runtime CDN tercakup THIRD_PARTY_LICENSES.md.
- CI: GitHub Actions Node 20, `npm install`, `npm test` (push/PR ke main).

### 2.2 Fitur nyata dari source

- **Panel**: klik-drag di area kosong membuat panel persegi (min 20×20 saat
  drag; model min 10), pilih/pindah/resize/rotasi via kontrol Fabric,
  Delete/Backspace menghapus panel terpilih. Panel = `fabric.Rect` fill
  transparan, border default 3px `#000000` radius 0.
- **Border/gutter/grid**: lebar 0.5–20, warna, radius 0–50 (ke panel
  terpilih atau default berikutnya); gutter default 8 (0–50) — **hanya
  memengaruhi template berikutnya**, panel lama tidak diatur ulang
  (`PanelModel.setGutter` mengabaikan daftar panel); grid snap 0–50 untuk
  panel hasil drag saja.
- **16 template** parametrik (`src/templates.js`, semua fungsi geometri
  murni dari lebar/tinggi/gutter): 4koma (2×2), 4koma-vertical, 2x3-grid,
  3x2-grid, shonen-6, shonen-5, webtoon-strip (5 vertikal), manga-classic,
  splash-right, splash-left, diagonal-split, l-shape, tiered-3,
  asymmetric-4, wide-top, wide-bottom. Catatan: "diagonal-split" sebenarnya
  1 lebar + 2 bawah (tidak ada diagonal/poligon); semua panel persegi.
- **5 preset halaman** (`src/page.js`): B5 1820×2570, A4 2100×2970,
  A5 1480×2100 (semua "px@10x" dari mm), Webtoon 800×1200, US Comic
  660×1025 ("px@100dpi"); bleed tetap 20 yang **dikurangkan** dari canvas
  (canvas = preset − 40 di tiap sumbu), bukan ditambahkan sebagai area
  bleed cetak. Tidak ada ukuran kustom, DPI nyata, CMYK, atau multi-halaman
  (satu halaman per proyek). Ganti preset **menghapus semua panel**.
- **Import gambar**: pilih panel → file `image/*` → FileReader data URL →
  skala cover (max scaleX/scaleY, tanpa offset/crop manual) → clipPath
  Rect seukuran panel, disisipkan di belakang border, tidak bisa dipilih/
  digeser lagi. Tidak ada validasi tipe/ukuran file selain `accept`.
- **Undo/redo**: snapshot JSON proyek, maks 50, Ctrl+Z/Ctrl+Y + tombol;
  Ctrl+S simpan. Snapshot hanya dipicu panel dibuat/diubah/template/
  import — menghapus panel dengan Delete **tidak** memicu snapshot
  (tidak bisa di-undo, dan redo berikutnya bisa menghidupkannya lagi).
- **Toolbar** satu baris (wrap), status bar jumlah panel/kursor/autosave.

### 2.3 AI, API key, biaya

Tidak ada AI, tidak ada API key, tidak ada akun, tidak ada network call dari
kode aplikasi. Satu-satunya jaringan: dua script CDN cdnjs di `index.html`
(+badge/header README). Setelah CDN ter-cache, praktis offline; tanpa
internet dan tanpa cache, app **tidak jalan sama sekali** (Fabric/jsPDF
tidak dibundel lokal). Biaya: nol.

### 2.4 Storage — cacat terpenting

- `StorageManager.serializeProject` hanya menyimpan **panel** (geometri,
  skala, stroke, radius, angle) + page + panelDefaults + gutter + versi
  `1.0.0`. **Gambar impor tidak diserialisasi sama sekali** (objek gambar
  Fabric dan `imageData` tidak ditulis). Akibat berantai:
  - Save/Load JSON kehilangan semua gambar, tersisa rangka panel.
  - Autosave localStorage (`wakuwaku_autosave`, tiap 30 detik, tawaran
    restore saat boot) juga kehilangan gambar.
  - Undo/redo (snapshot yang sama) menghapus gambar impor dari canvas.
- Autosave di-start sekali dengan nilai awal `page/panelDefaults/gutter`;
  karena `changePagePreset`/`setGutter` mengganti nilai di controller,
  closure autosave menyimpan **page/gutter basi** (panel tetap dari canvas
  yang sama). Restore bisa mengembalikan preset yang salah.
- `clearAll()` dan `deserializeProject()` hanya menghapus objek
  `panelType==='panel'` — gambar lama **tertinggal yatim** setelah ganti
  template/preset/load, dan menghapus panel tidak menghapus gambarnya.
- Load JSON: parse + cek `data.panels` saja; tidak ada validasi skema/
  rentang — file proyek jahat/rusak bisa membuat panel raksasa/NaN.
  `restoreProject` mengakses `data.page.presetKey` tanpa cek.
- Kuota localStorage tidak ditangani selain try/catch + console.warn.

### 2.5 Export

- **PNG**: `canvas.toDataURL` multiplier **2** (mis. B5 canvas 1780×2530 →
  PNG 3560×5060), unduhan `wakuwaku-layout.png`. Latar putih dari canvas.
- **SVG**: `canvas.toSVG()` — vektor untuk panel; gambar impor tertanam
  sebagai raster di dalam SVG (perilaku Fabric).
- **PDF**: raster PNG multiplier 2 ditempel full-page jsPDF unit `px`
  seukuran canvas (bukan mm/DPI cetak, bukan vektor). Klaim "PDF export"
  benar secara format, bukan print-ready.
- Export membersihkan seleksi dulu. Tidak ada export transparan khusus
  (latar canvas putih), tidak ada batch/multi-halaman.

### 2.6 Keamanan

- Permukaan kecil: tidak ada server, auth, upload jaringan, eval di runtime
  (eval hanya di `tests/setup.js` untuk memuat modul). Toolbar `innerHTML`
  hanya dari string statis + nama preset/template internal.
- **CDN tanpa SRI dan tanpa fallback lokal**: kompromi cdnjs = kode arbitrer
  di halaman yang memegang proyek localStorage pengguna. Untuk adopsi
  Jendral: bundel Fabric/jsPDF lokal + SRI bila tetap CDN.
- File proyek/gambar dari pengguna diproses lokal; risiko utama DoS lokal
  (gambar sangat besar → memori canvas/PNG 2×) dan JSON proyek tak
  tervalidasi di atas. Tidak ada sanitasi nama file (nama dibuat app).

### 2.7 Test & hardware

- 36 test Jest di 5 file: page (9), panel (10), templates (8), exporter (4),
  integration (5, termasuk "semua template × semua preset" dan roundtrip
  storage panel). `tests/setup.js` mem-mock `fabric.Rect/Image` dan hanya
  memuat page/panel/templates/exporter/storage — **`app.js`, `canvas.js`,
  `toolbar.js` tidak ditest**, jadi cacat gambar/autosave di §2.4 tidak
  tertangkap test. Exporter test mem-mock canvas, bukan render nyata.
- **RAM 4 GB**: paling ringan — browser-only, nol install untuk memakai.
  Beban sesaat: canvas A4/B5 ±5–6 MP dan PNG/PDF 2× (±4× piksel) plus
  gambar impor besar bisa melonjakkan memori tab; tetap jauh di bawah
  Open Carrusel. Klasifikasi §11: browser-only + network sekali (CDN) +
  storage kecil (localStorage + file JSON).

---

## 3. Lisensi persis

### Open Carrusel
- `LICENSE`: **MIT**, Copyright (c) 2026 **Enrique Rocha
  (@soyenriquerocha)** dan **Open Carrusel Contributors**. Izin
  pakai/salin/ubah/gabung/terbit/distribusi/sublisensi/jual, syarat
  menyertakan copyright + permission notice di semua salinan/bagian
  substansial, tanpa garansi.
- `NOTICE`: watermark versi Enrique Rocha (tododeia.com,
  github.com/soyenriquerocha, id `er-00809c4b` + karakter tak terlihat);
  menyatakan redistribusi/modifikasi/publikasi turunan **wajib**
  mempertahankan notice ini, copyright, dan kredit terlihat ke autor asli.
  Perlakukan sebagai kewajiban atribusi tambahan di atas MIT.
- Header SPDX MIT + id yang sama di hampir semua file source.
- Aset: screenshot `docs/screenshots/*.png`, `favicon.ico`, SVG bawaan
  Next/Vercel di `public/` — lisensi aset individual tidak dinyatakan;
  jangan adopsi asetnya. Google Fonts yang di-fetch tunduk lisensi font
  masing-masing (umumnya OFL) dan tidak dibundel repo.
- Dependency lockfile campuran MIT/Apache/ISC/MPL/LGPL/BSD/dll (§1.8) —
  redistribusi app utuh membawa kewajiban notice per paket.

### Wakuwaku
- `LICENSE`: **MIT**, Copyright (c) 2026 **izag8216**, syarat standar MIT.
- `THIRD_PARTY_LICENSES.md` (teks penuh, persis):
  - **Fabric.js 5.3.1 — MIT**, Copyright (c) 2008–2015 Printio
    (Juriy Zaytsev), sumber github.com/fabricjs/fabric.js.
  - **jsPDF 2.5.1 — MIT**, Copyright (c) 2022 James Hall (MrRio) and
    contributors, sumber github.com/parallax/jsPDF.
  Keduanya mewajibkan copyright+permission notice disertakan.
- Tidak ada aset/font gambar di repo. DevDependency test (Jest dkk.) tidak
  tercantum lisensinya di lockfile/repo — hanya relevan bila mendistribusi
  perkakas testnya.

Keduanya boleh dipakai komersial menurut MIT-nya, dengan atribusi di atas.
Ini ringkasan audit, bukan nasihat hukum.

---

## 4. Perbandingan & rekomendasi adopsi Jendral

| Kapabilitas | Open Carrusel | Wakuwaku | Saran Jendral |
|---|---|---|---|
| Carousel AI chat | Kuat (prompt+arc+brand) tapi terikat Claude CLI berbayar | — | Adaptasi prompt/arc/aturan ke divisi carousel; AI lewat konektor Jendral, bukan subprocess Bash |
| Kontrak render HTML→PNG eksak | Kuat, satu `wrapSlideHtml` | — | **Adopsi pola**, export konkurensi 1 untuk RAM 4 GB, sanitasi HTML sebelum render |
| Brand/template/preset | Ada; preset tanpa UI | Template layout panel 16 | Gabung: brand kit OC + geometri template Wakuwaku |
| Layout panel manga | — | Kuat & ringan, persegi saja | **Adopsi/adaptasi** geometri 16 template + preset halaman; perbaiki storage gambar |
| Export | PNG ZIP saja | PNG/SVG/PDF raster/JSON | Target Jendral: PNG+SVG vektor+PDF ukuran fisik; keduanya belum print-ready (CMYK/bleed nyata tidak ada) |
| Storage proyek | JSON file lokal, orphan upload | JSON+localStorage, gambar hilang | Skema proyek Jendral sendiri yang menyertakan aset |
| Keamanan model | Lemah bila terekspos (Bash AI, tanpa auth) | Kecil (CDN SRI) | Jangan warisi model OC; bundel lib Wakuwaku lokal |
| Biaya | Claude per pesan (plafon kode $1) | Nol | Wakuwaku gratis penuh; OC hanya bila Qulan memang berlangganan Claude |

Gap bersama: tidak ada CMYK/DPI cetak/bleed sejati, multi-halaman,
lettering/balon kata, konsistensi karakter, batch export, kompatibilitas
CorelDRAW/Canva — jangan diklaim dari dua repo ini.

## 5. Hasil uji runtime (jujur)

| Repo | Perintah yang direncanakan | Hasil | Alasan |
|---|---|---|---|
| Open Carrusel | `npm install`, `npm run build`, `npm run lint`, `npm run doctor` | **NOT RUN** | Pemeriksaan risiko eksekusi runtime melarang menjalankan/install/build/test isi repo ini pada sesi audit; selain itu install menarik Chromium ~300 MB + install script puppeteer/sharp (berat untuk target RAM 4 GB) dan fitur AI butuh Claude CLI terautentikasi berbayar. Tidak ada script test untuk dijalankan. |
| Wakuwaku | `npm install`, `npm test` | **NOT RUN** | Larangan eksekusi yang sama; install test menarik `canvas` native ber-install-script. App runtime-nya sendiri tidak butuh install, tetapi membuka/menjalankannya juga tidak dilakukan pada sesi ini. |

Tidak ada hasil PASS/FAIL yang diklaim. Uji lanjutan yang disarankan
(setelah persetujuan eksplisit menjalankan isi repo, di lingkungan
terisolasi): Wakuwaku — `npm test` lalu uji manual import gambar →
save/load/autosave/undo untuk membuktikan cacat §2.4 dan clip gambar;
Open Carrusel — `npm run doctor`, build+lint, export 1 carousel statis
tanpa AI, ukur RAM/puncak Chromium di mesin 4 GB, dan uji chat hanya bila
Qulan menyetujui biaya Claude-nya.

## 6. Batasan audit

- Statis saja: perilaku runtime (render Fabric/clipPath, SSE Claude,
  Puppeteer) disimpulkan dari source, belum dibuktikan eksekusi.
- Commit diambil dari penugasan; riwayat/aktivitas pemeliharaan upstream
  dan kerentanan dependency terkini (CVE) tidak diperiksa online.
- Harga/langganan Claude tidak diverifikasi ke Anthropic; yang pasti dari
  kode hanyalah plafon `--max-budget-usd 1.00` per pesan dan ketiadaan
  API key di repo.
- Inventaris 116 file ada di CSV pendamping; file biner (screenshot,
  favicon) diinventaris ukuran/jenisnya, isinya tidak diaudit visual.


# Audit Repo Besar — Comicgen & OpenManga

Tanggal audit: 14 Desember 2026. Auditor subagent untuk skill `jendral` Qulan.
Acuan: master prompt bagian E (Comicgen) dan G (OpenManga), metodologi §4, lisensi/keamanan §12.
Inventaris ringkas per kelompok file: `inventaris-repo-besar.csv` (folder yang sama).

> **Batasan eksekusi (penting, jujur):** di tengah audit, sistem mengeluarkan peringatan
> keamanan bahwa konten repo gagal cek risiko eksekusi. Sejak itu audit hanya membaca teks
> polos (`read`), tidak menjalankan kode/git/package manager di dalam repo. Karena itu
> **tidak ada uji runtime yang dijalankan** untuk kedua repo (status di §5). Inventaris
> hitungan file diperoleh sebelum peringatan; sesudahnya hanya pembacaan file.
> Tidak ada API berbayar/kredensial yang dipakai.

---

## 1. Identitas & provenance

| | Comicgen | OpenManga |
|---|---|---|
| URL | https://github.com/gramener/comicgen | https://github.com/pr0h0/OpenManga |
| Commit diaudit | `2207fe7` (2024-04-07, "DOC: Add faces.js as an alternative") | `211ecc1` (2026-12-05, "Release 0.23.0") |
| Branch | `v1` | `master` |
| Versi paket | 1.9.9 (`package.json`) | 0.23.0 |
| File (tanpa `.git`) | 4.957 | 851 |
| Ukuran di disk | 1,58 MB (**aset belum terunduh**, lihat LFS di bawah) | 25,22 MB |
| Bahasa | JavaScript (Node, CommonJS), SVG | TypeScript strict (Bun), Python (2 service) |
| Aktivitas | Terakhir 2024-04; tampak tidak terawat aktif | Sangat aktif; CHANGELOG 148 KB, rilis 0.23.0 |

### Temuan kritis Comicgen: aset adalah pointer Git LFS
`.gitattributes` berisi `svg/** filter=lfs …`. File contoh `svg/dee/index.svg` dan
`svg/dee/index.json` yang dibaca hanya berisi pointer LFS (`oid sha256:… size 176/85`),
bukan SVG/JSON asli. Artinya checkout lokal ini **belum mengunduh objek LFS**: 4.862 file
`.svg` + 26 `index.json` karakter adalah pointer. Konsekuensi: (a) render SVG statis dari
checkout ini mustahil tanpa `git lfs pull` (unduhan jaringan + eksekusi git di repo, tidak
dilakukan); (b) isi `index.json` per karakter (defaults, replace/warna, pola angle/emotion/pose)
tidak dapat diverifikasi dari salinan ini — struktur disimpulkan dari nama folder, README,
dan kode `src/buildchars.js`/`getconfig.js`.

---

## 2. Comicgen (bagian E)

### 2.1 Inventaris terstruktur
Ekstensi: `.svg` 4.862, `.json` 28, `.woff2` 27, `.png` 18, `.js` 9, `.md` 2, `.html` 2, `.yml` 1, `.gif` 1.
Folder atas: `svg/` 4.885, `fonts/` 28, `docs/` 23, `src/` 7, sisanya file akar.

`svg/` = 25 folder "karakter/template", masing-masing wajib `index.svg` + `index.json`
(ditegakkan `buildchars.js`), plus `svg/index.json` akar. Tiga pola organisasi:

1. **Emosi × pose** (`emotion/`, `pose/`): ava (32), aryan (16), bill (45), biden (37),
   evan (32), sophie (45), trump (39).
2. **Sudut × (emosi/pose di dalamnya)** (`straight/`, `side/`, `sitting/`, `back/`):
   dee (120), deenuova (121), dey (108), deynuovo (108), priya (89), priyanuova (89),
   ringo (85), ringonuovo (85), ethan (68, ada `back/`), bean (61). Varian `*nuova/*nuovo`
   adalah gambar ulang karakter yang sama.
3. **Berlapis/komponen**: aavatar (330; `expression/ gender/ pose/`), facesketch (33;
   `eye/ face/ hair/ mouth/ nose/`), humaaans (42; `body/ bottom/ head/`), smiley (80;
   28 subfolder objek), guage (14; `bottle/ clock/ guage/ thermometer/` — ejaan upstream),
   speechbubble (2; template dinamis).
4. **Set emoji/ikon (bukan karakter komik)**: noto (2.165; `icon/`), fxemoji (1.038;
   `flags/ nature/ objects/ people/ places/ symbols/`). Dua folder ini = 65% seluruh repo.

README mendokumentasikan kosakata baku: **41 emosi** (`afraid … worried`) dan **38 pose**
(`explaining … yuhoo`) dengan matriks ketersediaan per sudut (standing/side/sitting/back).
Tidak semua karakter punya semua kombinasi; ketersediaan nyata hanya terbaca dari
`dist/characterlist.json` hasil build (tidak ada di checkout; dibuat `npm run build`).

Kode inti `src/` (7 file): `comicgen.js` (mesin render), `comicserver.js` (Express),
`buildchars.js` (build `dist/characterlist.json` + `dist/fs.json`), `getconfig.js`
(gabung `index.json` berjenjang + `import`), `speechbubble.js` (balon teks + ukur font),
`fsjson.js` (fs virtual dari `dist/fs.json` untuk embed, mis. Power BI), `interpolate.js`.
`index.html`+`script.js` = builder web. `fonts/` = 27 woff2 dari 10 keluarga Google Fonts
(Architects Daughter, News Cycle, Indie Flower, Amatic SC, Schoolbell, Just Another Hand,
Neucha, Handlee, Roboto, Inconsolata) dipakai `speechbubble.js` via fontkit.
`pkg/docker/Dockerfile`: node:18.8.0-slim + `npm install -g comicgen` (**dari registry,
bukan source lokal**).

### 2.2 Kapabilitas nyata (dari kode, bukan klaim)
- **Render SVG komposit**: `comicgen({name, angle, emotion, pose, …})` → string SVG.
  Template `index.svg` adalah Mustache berisi tag `<comic name="{{name}}/…">` rekursif;
  `getconfig` menggabung `index.json` dari root ke folder karakter (defaults, `replace`).
- **Kustomisasi warna**: parameter `replace` (mis. `shirt=#EA9A00`) mengganti atribut
  elemen yang cocok selector CSS (cheerio). Juga `width/height/scale/x/y/mirror`,
  `box/boxcolor/boxgap` (panel roughjs), `<interpolate>` antar dua karakter
  (path/warna/angka via d3-interpolate-path & color-interpolate).
- **Speech bubble dinamis**: fungsi Mustache `{{#speechbubble}}teks{{/speechbubble}}`;
  wrap teks diukur fontkit dengan 10 font di atas, bentuk balon + pointer + jitter `rough`.
- **REST API**: `GET /comic?name=…&angle=…&emotion=…&pose=…` → SVG, atau PNG bila
  `ext=png` (sharp, 256 warna). CORS `*`, cache 1 jam. HTML API `<comic-gen>` via
  uifactory CDN (eksternal). Plugin Power BI adalah repo terpisah.
- **Bukan**: editor komik/panel multi-halaman, lettering bebas, ekspor PDF, konsistensi
  karakter AI. Ini pustaka aset+kompositor SVG satu karakter per panggilan.

### 2.3 Lisensi persis
- **Kode**: MIT, Copyright 2019 Gramener (`LICENSE` teks MIT standar; `package.json`
  `"license":"MIT"`). Boleh komersial/redistribusi dengan menyertakan notice.
- **Aset karakter** (README §Character credits) — **tidak seragam**:
  - **CC0**: aavatar, ethan, facesketch (Devarani B); smiley (Jed + Ramya); ava, bean,
    biden, dee, dey, evan, speechbubbles, trump (Ramya Mylavarapu); bill; sophie;
    aryan; (juga disebut holmes, jaya, watson, zoe, ricky — **foldernya tidak ada** di
    checkout ini, kredit lebih tua dari isi repo).
  - **Apache-2.0**: noto (Google Noto emoji).
  - **CC-BY** (versi tidak disebut di README; tautan humaaans = CC-BY 4.0): fxemoji
    (Mozilla), humaaans (Pablo Stanley). Wajib atribusi bila dipakai/didistribusikan.
  - Varian `deenuova/deynuovo/priyanuova/ringonuovo` tidak disebut eksplisit di kredit;
    perlakukan mengikuti karakter induknya (CC0) tetapi catat sebagai **belum terverifikasi**.
  - Karakter biden/trump: CC0 atas gambarnya, tetapi **hak publisitas/kemiripan tokoh nyata**
    di luar lisensi — risiko terpisah untuk pemakaian komersial.
- **Font** `fonts/*.woff2`: diunduh dari Google Fonts (`fonts/README.md`), **tidak ada file
  lisensi font di repo**. Keluarga-keluarga itu umumnya OFL-1.1/Apache-2.0 di upstream,
  tetapi redistribusi dari paket Jendral wajib menyertakan lisensi per font yang diverifikasi
  sendiri — jangan andalkan repo ini.
- **Dependensi** (`package.json`): express 4, cheerio 1.0.0-rc.10, sharp ^0.33.2,
  roughjs, mustache 4, lodash 4, glob 8, fontkit 2, body-parser, rimraf 3, winston 3,
  color-interpolate, d3-interpolate-path (umumnya MIT/Apache; sharp membawa libvips LGPL
  sebagai biner — sama seperti catatan OpenManga).

### 2.4 Kebutuhan jalan & biaya
Node saja; tanpa DB/Redis/API key. `npm install` menjalankan `postinstall`
(`npm run build && node src/speechbubble.js`) — build butuh objek LFS sudah terunduh.
Docker opsional (image `gramener/comicgen`, port 3000). Biaya: nol (self-host); layanan
publik gramener.com/comicgen gratis menurut README. RAM kecil; cocok target 4 GB.
Catatan: `npm run lint` menjalankan `prettier --write` (mengubah file) + `npm audit`.

### 2.5 Keamanan (statis)
- `comicserver.js`: `express.static` menyajikan **seluruh root repo**; tanpa auth,
  tanpa rate limit; CORS `*`. Layak hanya sebagai layanan aset publik/lokal.
- Parameter `name` masuk `path.join(root, name)` tanpa sanitasi terlihat → dugaan
  **path traversal** (`name=../…`) membaca `index.svg` di luar `svg/`; belum diuji runtime.
- Teks speech bubble dan atribut disisipkan ke SVG tanpa escaping terlihat → dugaan
  **injeksi markup/XSS** saat SVG disajikan `image/svg+xml` dari origin tepercaya.
- Dependensi tua (cheerio rc, eslint 7, node 18.8 di Dockerfile) dan repo dorman sejak
  2024-04 → risiko kerentanan tak tertambal; audit dependensi tidak dijalankan.
- `postinstall` menjalankan kode saat install (lazim, tapi catat untuk rantai pasok).

---

## 3. OpenManga (bagian G)

### 3.1 Peta arsitektur (apps/packages/services)
Bun workspace (`apps/*`, `packages/*`), TypeScript strict. Ekstensi: `.ts` 490, `.tsx` 127,
`.json` 83, `.sql` 55, `.md` 32, `.webp` 17 (screenshot docs).

**Apps (305 file)**
- `apps/web` (154): SPA React+Vite (`base=/app/`), TanStack Router/Query, Tailwind v4,
  Zustand, react-konva (editor halaman). Font terbundel di `public/fonts` (DejaVu, Comic Neue).
- `apps/api` (101): Hono+Zod; route per domain, MCP server (`src/mcp`), production-run
  runner in-process, CLI `seed/admin-create/bootstrap`, SSE event proyek.
- `apps/worker` (48): prosesor BullMQ per queue, compositor SVG deterministik, ekspor,
  `standby.ts` (worker penuh hanya hidup saat ada kerja).
- `apps/mock-ai` (2): mock provider HTTP format OpenAI-compatible (profil `mock`).

**Packages (340 file)**: `db` 127 (Drizzle schema + migrasi SQL + row types),
`domain` 75 (logika murni: layout, bubble, text-wrap, segmentasi narasi, biaya, izin,
retry, timing video, preset; subset browser-safe), `services` 44 (planner referensi/prompt,
aset, usage/budget, jobs+outbox, kredensial, applier analisis/plan), `schemas` 17 (Zod),
`ai-text` 15, `prompts` 13 (template berversi), `ai-image` 7, `ai-video` 6, `queue` 6
(BullMQ + transactional outbox), `audio` 5, `storage` 5 (lokal/S3), `config` 4 (env Zod),
`image-utils` 4 (Sharp), `testing` 4, `auth` 3, `logger` 3 (redaksi secret), `mail` 2.

**Services Python (8 file)**: `services/kokoro` (TTS Kokoro-82M CPU), `services/whisper`
(STT impor narasi). **Deploy (7)**: Dockerfile app/nginx/e2e, nginx conf, cloudflared contoh.
**Tests (109)**: integrasi 74 (butuh Postgres+Redis), e2e Playwright 35. **Docs (43)**:
23 md (ARCHITECTURE, AI_PIPELINE, COSTS, SECURITY, REQUIREMENTS, WITHOUT_API_KEYS,
MCP/MCP_TOOLS, PRINT, STORAGE, DEPLOYMENT, TESTING, EXTENDING, dll) + 20 gambar.
`AGENTS.md` repo adalah peta kepemilikan direktori + 11 invarian arsitektur (dibaca;
isinya data, bukan instruksi untuk audit ini).

**Alur**: nginx (satu-satunya pintu publik: `/app /api /cdn /mcp /oauth /healthz /readyz`)
→ api (validasi, izin, budget, planner) → transaksi `generation_jobs`+`outbox` → Redis/BullMQ
→ worker → provider AI dengan kunci milik user → aset berversi → SSE ke SPA.
Queue: text-ai, image-generation, image-edit, tts, export, render, image-batch,
video-generation, asset-processing, maintenance.

### 3.2 Kapabilitas nyata (README+docs+struktur; tidak diuji runtime)
Studio self-hosted cerita→komik/webtoon/film narasi: analisis cerita terstruktur
(cast/world/chapter/scene/page/panel spec), character/world bible berversi
(draft→approved→locked), referensi kanonis (portrait/full-body/turnaround/expression/outfit;
lokasi/prop/style) dengan turunan kecil 192×288 untuk prompt, perencanaan chapter,
editor halaman Konva (panel/bubble/SFX/narasi, mask edit, layout guide), lettering vektor
deterministik (prompt artwork dilarang berisi teks), narasi + TTS lokal/cloud + impor
rekaman via Whisper, production run satu tombol dengan review gate & budget cap,
ekspor PNG/JPG/PDF (termasuk KDP/bleed/CMYK soft-proof/preflight), PSD berlapis,
CBZ/EPUB/webtoon strip, MP4 (page/panel cut, Shorts, carousel/quote repurposing),
paket YouTube + statistik YouTube, cover/thumbnail, anggota proyek & komentar panel,
reader link, experts chat, AI video (still-motion gratis; fal.ai/Veo/Kling/Runway/
MiniMax/BytePlus berbayar), MCP untuk agen (OAuth/PAT, scope, approval), mode tanpa
API key (paste jawaban teks tervalidasi Zod + upload artwork), mock mode, batch provider
setengah harga, dashboard biaya, admin. Ini aplikasi penuh, bukan skill/pustaka.

**Provider AI** (BYOK, dipilih per run dari kredensial user; tidak ada kunci server):
teks — Meta Muse, OpenAI, DeepSeek, Gemini, Anthropic, OpenRouter, OpenAI-compatible
kustom, langganan Claude Code/Codex (CLI opsional +550/+610 MB image); gambar — Meta
`muse-image-1.0`, OpenAI `gpt-image-2`, Gemini, OpenRouter; TTS — Kokoro lokal,
OpenAI/Gemini/ElevenLabs; video — lihat di atas. Batch: hanya OpenAI & Google.

### 3.3 Lisensi persis
- **Kode**: **Apache-2.0**, Copyright 2026 OpenManga contributors (`LICENSE` penuh +
  appendix; `package.json` `"license":"Apache-2.0"`). Komersial boleh; wajib sertakan
  LICENSE, pertahankan notice, tandai file yang diubah; ada hibah paten.
- **Nama/logo**: **bukan** bagian lisensi (`TRADEMARK.md`): fork publik wajib rebrand;
  rujukan deskriptif "based on OpenManga" boleh.
- **`licenses/`** (2 file, persis yang diminta diperiksa):
  - `OFL-1.1.txt`: Comic Neue (Regular/Bold .otf di `apps/web/public/fonts`), SIL OFL 1.1,
    Reserved Font Name "Comic Neue" — lisensi wajib ikut redistribusi; versi modifikasi
    tidak boleh memakai nama itu.
  - `DejaVu-License.txt`: DejaVu Sans (+Bold .ttf) — Bitstream Vera + Arev copyright,
    perubahan DejaVu public domain; wajib sertakan notice; modifikasi tidak boleh
    memakai nama Bitstream/Vera/Arev; file upstream verbatim (termasuk term TeX Gyre DJV
    yang tidak dikirim).
- **`NOTICE`** merinci pihak ketiga: Kokoro-82M Apache-2.0 (bobot **tidak** didistribusikan,
  diunduh dari HuggingFace saat runtime; paket python `kokoro` Apache-2.0); libvips via
  sharp **LGPL-3.0-or-later** (biner prebuilt di image); paket sistem Debian di image
  (ffmpeg **GPL**, espeak-ng **GPL-3.0-or-later**, fontconfig, fonts-dejavu-core,
  fonts-comic-neue, tini, ca-certificates; base image oven/bun, nginx:alpine,
  postgres:alpine, redis:alpine); dependensi runtime lain permisif
  (MIT/ISC/BSD-3/0BSD/Apache-2.0/Unlicense; drizzle-orm/sharp/detect-libc Apache-2.0,
  postgres-js Unlicense); build-time `lightningcss` MPL-2.0 dan `caniuse-lite` CC-BY-4.0
  (tidak masuk image terbit). Output AI: hak mengikuti term provider masing-masing.
- Kontribusi: DCO (`Signed-off-by`), tanpa CLA.

### 3.4 Kebutuhan Docker/DB/Redis/API key/biaya
- **Wajib Docker Engine + Compose v2** (Windows/macOS hanya via Docker Desktop; host
  langsung tidak didukung). Layanan: postgres:17-alpine, redis:7-alpine (AOF, maxmemory
  512 MB, noeviction, **tanpa password** karena tidak dipublikasikan), migrate (one-shot),
  api, worker, nginx (bind 127.0.0.1:3480 default); profil opsional `tts` (kokoro),
  `stt` (whisper), `mock`, `tunnel` (cloudflared). Image terbit GHCR linux/amd64 saja;
  arm64 build sendiri.
- **Secret wajib di `.env`**: `POSTGRES_PASSWORD`, `SESSION_SECRET` (≥32 char; placeholder
  contoh ditolak saat boot). `DATABASE_URL`/`REDIS_URL` disusun compose. Opsional penting:
  `CREDENTIALS_ENCRYPTION_KEY` (tanpa ini diturunkan dari SESSION_SECRET — rotasi secret
  membuat kunci BYOK tak terbaca), URL publik, `COOKIE_SECURE`.
- **API key**: tidak perlu untuk boot; BYOK per user, terenkripsi AES-256-GCM, tampil
  `…last4`. Tanpa kunci: paste-mode teks + upload artwork + Kokoro lokal; cover/thumbnail/
  masked-edit tidak tersedia. `AI_MOCK_MODE` untuk demo (ditolak di production kecuali
  diizinkan eksplisit).
- **Sumber daya** (docs/REQUIREMENTS, terukur upstream): tanpa TTS 2 core/4 GB RAM;
  dengan Kokoro default 8 core/8 GB (kokoro 3,8 GiB @4 worker; mem_limit compose: worker &
  kokoro 6 GB, api/migrate/postgres 1 GB, redis 768 MB, nginx 256 MB). Image: app 1,22 GB,
  kokoro 2,12 GB, postgres 424 MB, nginx 78 MB, redis 58 MB. Aset ±2,7 GB/50 proyek;
  paket proyek ±4,3 MB/panel; disk nyaman 40 GB. Kokoro unduh bobot 314 MB pertama kali;
  Whisper model ±1,6 GB. **Untuk target Windows RAM 4 GB Qulan: hanya konfigurasi tanpa
  TTS lokal yang masuk akal, dan itu pun mepet bersama Docker Desktop.**
- **Biaya provider** (docs/COSTS, pengukuran Sep–Okt 2026, bukan kuotasi): gambar dominan.
  `gpt-image-2` low $0,0138–0,0158/panel; Meta flat $0,01/gambar; Gemini ±$0,035;
  referensi medium $0,058–0,094; video fal Seedance 480p $0,0097/detik. Chapter rata-rata
  24 panel ≈ $0,24–0,38; cerita 2 jam (820–1.100 panel) gambar $11–17 + teks $0,37–1,13.
  Batch OpenAI/Google −50% (≤24 jam). Kontrol: cap proyek default $5, ceiling server
  bulanan, estimasi sebelum antre. Teks langganan Claude/ChatGPT tercatat $0 (kuota plan).

### 3.5 Keamanan (klaim docs/SECURITY+ARCHITECTURE+compose; bukan verifikasi kode menyeluruh)
Kuat di atas kertas: Argon2id, sesi opaque HMAC, CSRF double-submit, rate limit Redis +
lockout, CSP ketat, Zod di semua input, gerbang izin proyek (404 non-anggota), upload
magic-byte + re-encode Sharp (strip EXIF, ≤40 MP), kunci aset opaque anti-traversal,
aset hanya setelah otorisasi (X-Accel-Redirect / presigned S3 900 dtk), BYOK AES-256-GCM
+ rotasi kunci, endpoint kustom wajib HTTPS publik (anti-SSRF, dicek ulang tiap pakai),
prompt injection diisolasi delimiter + validasi Zod, MCP OAuth 2.1 PKCE/PAT + scope +
approval aksi sensitif, container `no-new-privileges`+`cap_drop ALL`, hanya nginx
terpublikasi, registrasi tertutup default, dev mailbox admin-only & mati default,
audit events, logger meredaksi secret, tanpa telemetri.
Risiko/catatan: permukaan sangat besar (MCP, reader link token 144-bit disimpan apa adanya,
presigned URL = bearer, impor ZIP ≤4 GB dengan batas rasio anti-zip-bomb, token YouTube,
CLI agen langganan di server, Redis tanpa password mengandalkan jaringan internal,
`AI_ALLOW_PRIVATE_BASE_URLS`/`AI_MOCK_ALLOW_IN_PRODUCTION` berbahaya bila dinyalakan).
Keamanan nyata belum terverifikasi runtime oleh audit ini.

---

## 4. Implikasi adopsi ke Jendral (ringkas)
- **Comicgen**: cocok sebagai modul aset SVG karakter (subdivisi Character & Illustration /
  Visual Asset & Rendering): kosakata emosi/pose, pola layer, speech bubble, kustomisasi
  warna. Syarat: unduh LFS, pisahkan lisensi per folder (CC0 bebas; CC-BY atribusi;
  Apache-2.0 notice; font verifikasi sendiri; hindari biden/trump untuk komersial),
  jangan jalankan `comicserver` apa adanya ke publik.
- **OpenManga**: jangan ditanam sebagai aplikasi ke skill; ekstrak **pengetahuan/workflow**
  (bible, referensi kanonis, panel spec, lettering deterministik, budget/approval gate,
  paste-mode, skema jawaban) sebagai referensi subdivisi Comic/Manga/Webtoon dengan
  provenance Apache-2.0 + NOTICE; menjalankan instansinya adalah keputusan deployment
  terpisah (Docker, ≥4–8 GB, BYOK) dan fork publik wajib rebrand.

## 5. Uji runtime (jujur)

| Uji | Status | Bukti/alasan |
|---|---|---|
| Inventaris file & hitungan per kelompok (kedua repo) | PASS | 4.957 & 851 file terhitung; CSV terlampir |
| Baca lisensi kode/aset/font (kedua repo, termasuk `licenses/` OpenManga) | PASS | LICENSE/NOTICE/TRADEMARK/README credits dibaca teks polos |
| Comicgen render SVG statis | **BLOCKED** | Aset = pointer Git LFS (`.gitattributes`, `svg/dee/index.svg` berisi oid); render butuh `git lfs pull`+install; plus peringatan keamanan melarang eksekusi konten repo |
| Comicgen `npm install`/build/server/PNG | NOT RUN | Sama; `postinstall` menjalankan kode, tidak dilakukan |
| OpenManga build/test/dev (Bun) | NOT RUN | Larangan eksekusi; juga butuh Postgres+Redis |
| OpenManga `docker compose up` | **BLOCKED** | Butuh Docker, `.env` secret (`POSTGRES_PASSWORD`, `SESSION_SECRET`), RAM 4–8 GB, unduh image/model; tidak ada persetujuan/kredensial, dan eksekusi repo dilarang peringatan keamanan |
| Panggilan provider AI berbayar | NOT RUN | Dilarang tugas; BYOK tidak tersedia |
| Verifikasi klaim keamanan/biaya OpenManga | NOT RUN | Hanya dibaca dari docs upstream; angka biaya pengukuran upstream Sep–Okt 2026 |

Untuk membuka blokir runtime perlu persetujuan eksplisit Qulan setelah penjelasan risiko
eksekusi, lalu: Comicgen — clone segar dengan LFS di sandbox terisolasi, render 1 karakter
SVG+PNG; OpenManga — host Docker ≥8 GB (atau 4 GB tanpa TTS), `.env` lokal, `AI_MOCK_MODE`
atau paste-mode tanpa kunci berbayar, smoke test seed demo.
