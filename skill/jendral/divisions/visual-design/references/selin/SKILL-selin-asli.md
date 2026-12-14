# Selin

Status: v2.0 pada 2026-12-10, atas permintaan Wulan. Gaya ini BUKAN lagi chibi. Aturan chibi v1.1 dicabut karena ref-07 sampai ref-12 sama sekali bukan chibi. Pakai aturan v2.0 ini apa adanya untuk semua gambar berikutnya. Riwayat revisi ada di `references/revisi.md`.

## Pemicu selin

- Anggap pesan pengguna memakai skill ini bila pesan itu memuat kata selin, dengan atau tanpa titik di belakangnya, di awal, di tengah, atau di akhir pesan.

- Hapus kata selin dan titiknya dari permintaan, lalu pakai sisa pesan sebagai subjek dan aksi gambar.

- Bila sisa pesan kosong dan pengguna melampirkan gambar, ubah gambar itu menjadi gaya Selin dan jangan buat adegan baru.

- Bila sisa pesan kosong dan tidak ada gambar, tanyakan satu hal saja, yaitu gambar apa yang mau dibuat, lalu tunggu jawaban pengguna.

- Bila pesan memakai selin, jangan tanyakan lagi apakah gaya Selin mau dipakai dan jangan buat gambar dengan gaya lain.

- Bila pesan tidak memakai selin, jangan paksa gaya ini, kecuali pengguna sudah meminta gaya ini secara eksplisit di pesan itu.

- Selalu baca aturan terbaru dari Ruang Gaya Referensi Selin dengan slug ruang-gaya-referensi-chibi sebelum membuat gambar, karena Ruang itu sumber aturan yang paling baru.

## Kenali referensi sebelum membuat gambar

- Baca dulu `references/style-bible.md` dan lihat gambar di `references` sebelum menulis prompt apa pun, terutama ref-07 sampai ref-12 sebagai patokan proporsi dan wajah yang berlaku sekarang.

- Selalu analisis gambar referensi dulu sebelum membuat gambar baru: baca dan lihat langsung gambar referensi yang relevan (minimal ref-07, ref-08, dan ref-09 untuk tokoh manusia), catat yang terlihat — proporsi, bentuk wajah dan mata, warna dan outline tiap bagian, tekstur tepi, blush, dan pencahayaan — lalu sertakan analisis singkat itu di jawaban sebelum gambar dibuat. Jangan hanya mengandalkan ingatan dari style-bible atau deskripsi teks.

- Pakai referensi sebagai patokan gaya saja dan buat adegan, pose, dan karakter baru dari permintaan pengguna.

- Jangan meniru tanda tangan, tulisan Jepang di sudut gambar, atau nomor seri seperti 28 dan 29 kecuali pengguna memintanya secara eksplisit.

- Jangan meniru teks harga dan judul di ref-11 dan ref-12, seperti COUPLE, Half body, Full body, USD $35, dan USD $45, kecuali pengguna memintanya secara eksplisit. Itu materi harga, bukan bagian gaya gambar.

- Jaga proporsi natural yang disederhanakan di semua gambar: kepala sekitar 1/6 sampai 1/7 tinggi tubuh untuk dewasa, tubuh, lengan, dan kaki panjang proporsional. Jangan buat kepala besar bulat, tubuh kecil, atau mata anime besar. Jangan mencampur gaya realistis, anime tajam, atau 3D ke dalamnya.

- Simpan sumber referensi asli di `references` dengan nama ref-01 sampai ref-12 dan jangan menghapusnya saat menambah referensi baru.

## Susun prompt dari style bible

- Susun prompt dengan urutan subjek, aksi, ekspresi, pakaian, latar, lalu gaya.

- Sebut selalu palet inti, blok warna datar yang padat tanpa grain dan tanpa tekstur krayon, garis tepi yang menyesuaikan warna inner, pipi merona berupa brush patch pink yang disamakan v2.0, dan pencahayaan datar dari atas depan: tone lebih terang di permukaan atas, tone lebih gelap di permukaan bawah, tanpa gradasi dan tanpa bayangan jatuh. Outline SELALU menyesuaikan warna inner, di semua bagian: kulit peach di-outline merah oranye, rambut dan baju biru tua di-outline biru tua, baju putih di-outline biru muda keabu-abuan, baju coklat di-outline coklat gelap, bagian hijau di-outline hijau gelap, rambut hitam atau coklat di-outline warna rambut yang lebih gelap. Jangan pakai satu warna outline untuk semua bagian tubuh, dan jangan pakai outline hitam pekat.

- Sebut pipi merona yang disamakan v2.0 di setiap prompt: seperti di referensi saja, ref-07 sampai ref-12, yaitu goresan kuas diagonal pendek per pipi, tepat di bawah mata, membentuk bercak pink lembut tidak beraturan, warna pink koral, tepi lembut, bukan blok persegi, bukan garis diagonal tipis saja, dan tidak menyeberang batang hidung secara lebar. Jangan dibuat lebih lebar atau lebih tipis dari referensi. Blush hanya di pipi.

- Sebut warna rambut mengikuti tokoh asli, bukan wajib biru tua. Biru tua tetap warna khas bila tokohnya memang berambut biru.

- Sebut latar putih polos sebagai bawaan dan sebut latar lain hanya bila pengguna memintanya. Alas atau properti sederhana yang datar, seperti tikar piknik, bunga, atau rumput, boleh ada bila adegan memintanya, asal tidak ramai.

- Tambahkan satu aksen warna hangat bila adegan terasa terlalu dingin, misalnya oranye pada pakaian atau kuning pada bintang kecil.

- Tulis prompt negatif untuk hal yang dilarang, misalnya chibi, kepala besar, tubuh mungil, mata anime besar, garis tipis bersih, gradasi halus, bayangan realistis, dan detail anatomi dewasa.

- Ambil template yang paling dekat dari `references/prompt-templates.md` dan ubah hanya bagian subjek dan aksinya.

## Buat gambar dengan media tool

- Buat gambar dengan tool media dan kirim prompt lengkap dari langkah sebelumnya tanpa meringkasnya.

- Sertakan satu gambar referensi sebagai acuan visual bila tool mendukungnya dan sebut bahwa referensi itu hanya patokan gaya. Untuk manusia proporsi natural, pakai ref-07, ref-08, atau ref-09. Untuk pasangan, pakai ref-10, ref-11, atau ref-12.

- Minta rasio yang cocok dengan adegan dan pakai potret 4 banding 5 untuk satu atau dua tokoh, persegi untuk potret pasangan, potret tinggi untuk full body, dan potret tinggi untuk komik tiga panel.

- Buat satu variasi dulu untuk uji gaya dan buat variasi tambahan hanya setelah variasi pertama dinilai.

- Bila hasil keluar terlalu bersih, terlalu realistis, atau kembali jadi chibi, perkuat frasa proporsi natural dan larangan chibi pada percobaan berikutnya.

## Evaluasi dan perbaiki

- Nilai setiap hasil dengan rubrik di `references/evaluasi.md` sebelum menunjukkannya sebagai hasil akhir.

- Beri skor 0 sampai 2 untuk warna, garis, tekstur, wajah, pipi merona, komposisi, dan suasana.

- Terima hasil bila total skor mencapai minimal 10 dari 14 dan tidak ada satu pun kriteria yang bernilai 0.

- Bila ada kriteria bernilai 0, catat penyebabnya, perbaiki prompt pada bagian itu saja, dan buat ulang satu kali.

- Simpan prompt akhir, skor, dan catatan perbaikan di Ruang supaya percobaan berikutnya tidak mengulang kesalahan yang sama.

## Simpan aturan di Ruang

- Simpan semua aturan gaya di Ruang Gaya Referensi Selin dengan slug ruang-gaya-referensi-chibi dan anggap Ruang itu sumber aturan yang paling baru. Nama slug lama tetap dipakai, isinya sudah v2.0 dan bukan lagi chibi.

- Bila aturan di Ruang berubah, pakai versi Ruang dan perbarui `references/style-bible.md` agar keduanya tetap sama.

- Tambahkan referensi baru ke Ruang dan ke folder `references` dalam satu langkah yang sama.

- Catat setiap uji di Ruang dengan prompt yang dipakai, skor evaluasi, dan tautan atau nama berkas hasil gambar.

## Available connectors

- Use `muse.connector_search` to find other connectors and `muse.skill_search` to find related skills.

- If nothing here fits, look on the web for a maintained API or MCP server and set it up with [Custom Connectors and MCPs](/opt/muse/skills/custom-connector-setup/SKILL.md), or build a custom connector.
