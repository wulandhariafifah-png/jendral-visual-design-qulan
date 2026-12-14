# Jendral Visual Design — milik Qulan

Repository publik ini berisi ekosistem **Jendral**, orchestrator Divisi Visual Design milik Qulan, beserta **Selin** sebagai referensi gambar utama. Tujuannya: akun Muse lain milik Qulan dapat memasang ulang Jendral persis seperti aslinya.

## Instruksi untuk Muse baru

Bila kamu Muse di akun lain Qulan dan diminta memasang Jendral dari repo ini:

1. Ambil seluruh isi repo ini.
2. Salin folder `skill/jendral/` menjadi skill terpasang di `~/workspace/custom-skills/jendral/`.
3. File biner (26 gambar canonical Selin dan 2 font) disimpan sebagai teks base64 berekstensi `.b64.txt` karena jalur unggah snapshot hanya menerima teks UTF-8. Jalankan `python3 tools/decode-assets.py` dari akar repo untuk memulihkan file biner aslinya di dalam `skill/jendral/`, lalu salin ulang atau decode langsung di folder terpasang. Verifikasi 26 gambar ada di `divisions/visual-design/references/selin/canonical/`.
4. Baca `skill/jendral/SKILL.md` dan `divisions/visual-design/references/selin/setting-lock.md`. Setting lock Selin dikunci Qulan 15 Desember 2026 dan hanya berubah atas keputusan baru Qulan.
5. Bangun ulang **Ruang Desain Jendral** mengikuti `SPESIFIKASI-RUANG-DESAIN-JENDRAL.md`.
6. Verifikasi dan laporkan: jumlah file skill, 26 gambar canonical Selin, setting lock terbaca, enam subdivisi, galeri Selin 26 gambar, dan ruang tampil tanpa gambar rusak atau luapan ponsel.

## Isi repo

- `skill/jendral/` — skill Jendral lengkap: orchestrator, Divisi Visual Design enam subdivisi, registry, rulebook, workflow, QA, template, tests/evals, dan modul upstream berlisensi terpisah per repo beserta LICENSE dan atribusi di `upstream/<owner>__<repo>/`.
- Selin di `skill/jendral/divisions/visual-design/references/selin/`: style bible, prompt templates, setting lock, dan 26 gambar canonical sebagai referensi utama dan pedoman. Kata pemicu gaya Selin adalah **selin**.
- `SPESIFIKASI-RUANG-DESAIN-JENDRAL.md` — spesifikasi membangun ulang Space Ruang Desain Jendral.
- `audit/` — 16 dokumen audit tujuh repository sumber.
- `runtime-tests/` — laporan dan bukti uji runtime (file teks; gambar keluaran uji tidak disertakan).
- `tools/decode-assets.py` — pemulih file biner dari `.b64.txt`.

## Catatan penting

- Repo `benkohcc/comic-strip-creator` **dikarantina** karena tidak ada lisensi: isinya tidak disertakan dan tidak dipakai, hanya catatan karantina di `skill/jendral/upstream/benkohcc__comic-strip-creator-KARANTINA/SOURCE.md`.
- 50 gambar referensi profesi/seragam Selin sudah dihapus atas perintah Qulan 15 Desember 2026 dan **tidak** ada di repo ini. Referensi Selin hanya 26 gambar canonical.
- Dua keputusan Qulan ditunda dan jangan dijalankan sampai Qulan meminta lagi: unduhan aset LFS comicgen dan pengiriman draf izin lisensi comic-strip-creator.
- Script upstream adalah referensi; jangan dijalankan otomatis tanpa pemeriksaan keamanan.
- Koneksi akun, kredensial, dan pengaturan aplikasi tidak ikut berpindah lewat repo ini.
