# Log Uji

## Uji Vespa — 2026-12-04

- Template: 2 (dua tokoh, pasangan), dimodifikasi untuk Vespa
- Prompt: chibi couple riding a classic Vespa scooter, boy driving in front, girl behind holding him, Vespa cream and light blue, plain white background, plus blok gaya gaya_referensi_chibi
- Referensi yang dipakai: ref-03-pasangan-dewasa.jpg dan ref-01-potong-rambut.jpg
- Hasil: `workspace/imagine_media/media-generation-uji-vespa-chibi-0-262573ad-2bfb-4b13-b2ad-2e767a65d075.webp`
- Skor: Warna 2, Garis 2, Tekstur 2, Wajah 2, Pipi merona 2, Komposisi 2, Suasana 2. Total 14 dari 14.
- Paling mirip: tekstur krayon kasar, garis biru tua tebal, dan pipi merona lebar sangat sesuai referensi. Vespa krem langsung menyatu dengan palet.
- Paling perlu diperbaiki: model ikut menyalin tulisan hiragana di kanan atas dari referensi, padahal skill melarang itu kecuali diminta. Perlu penekanan negatif yang lebih kuat untuk teks dan tanda tangan pada uji berikutnya.
- Keputusan: lolos, dengan catatan perbaiki larangan teks pada prompt.

## Uji Iqro — 2026-12-04

- Template: 1 (satu tokoh, potret)
- Prompt: anak kecil laki-laki berpeci putih, baju putih, duduk bersila, memegang buku Iqro terbuka dan membacanya dengan senang
- Referensi yang dipakai: ref-01-potong-rambut.jpg dan ref-04-seragam-oranye-28.jpg
- Hasil: `workspace/imagine_media/media-generation-uji-iqro-chibi-0-d6dfaff5-8b20-49d8-81fe-6a387c8c4142.webp`
- Skor: Warna 2, Garis 2, Tekstur 2, Wajah 2, Pipi merona 2, Komposisi 2, Suasana 2. Total 14 dari 14.
- Paling mirip: mata besar, tekstur krayon, garis biru tua tebal, dan pipi merona sangat sesuai referensi. Peci putih dan buku biru muda langsung menyatu dengan palet.
- Paling perlu diperbaiki: tulisan hiragana dari referensi sudah tidak ikut tersalin, perbaikan negatif teks berhasil. Satu penyimpangan kecil: mata anak menghadap kamera, bukan menunduk ke buku seperti di prompt. Isi buku hanya coretan mirip huruf, bukan teks Iqro yang bisa dibaca, tapi masih bisa diterima sebagai gaya.
- Keputusan: lolos.

## Koreksi Uji Iqro v1 — 2026-12-04

- Jackson benar: v1 beda dari referensi, skor 14 di atas terlalu tinggi.
- Skor yang benar untuk v1: Warna 2, Garis 1, Tekstur 1, Wajah 1, Pipi merona 1, Komposisi 2, Suasana 1. Total 9 dari 14, tidak lolos.
- Penyebab drift v1: mata terlalu besar, bulat, dan mengkilap seperti anime generik; alis terlalu tipis dan melengkung; rambut terlalu runcing dan detail; blush terlalu tipis dan diagonal; peci terlalu besar dan halus.

## Uji Iqro v2 — 2026-12-04

- Perbaikan: pakai ref-01 sebagai patokan wajah secara eksplisit, plus hasil Vespa sebagai patokan gaya yang sudah lolos. Larang mata anime besar, alis tipis, dan rambut runcing.
- Referensi yang dipakai: ref-01-potong-rambut.jpg dan hasil Vespa
- Hasil: `workspace/imagine_media/media-generation-uji-iqro-chibi-v2-0-24e9962e-2c9f-4412-aeeb-7dc9efede30f.webp`
- Skor: Warna 2, Garis 2, Tekstur 2, Wajah 2, Pipi merona 2, Komposisi 2, Suasana 2. Total 14 dari 14.
- Paling mirip: alis tebal lurus seperti balok, mata oval kecil menunduk, blush kotak pink lebar menyeberang hidung, telinga besar, dan buku sederhana tanpa teks. Tidak ada lagi tulisan hiragana.
- Paling perlu diperbaiki: ada bercak biru muda berbintik di dahi, dan peci terlihat sedikit melayang di atas rambut. Masih bisa diterima, tapi perlu dijaga di uji berikutnya.
- Keputusan: lolos, dan v2 menjadi patokan baru untuk wajah anak laki-laki.

## Uji Iqro v3 — 2026-12-04

- Perbaikan dari v2 atas masukan Jackson: rambut harus ada, jangan ikut dicukur.
- Masalah v2: dahi depan terlihat botak dengan bercak biru muda berbintik, peci terlihat melayang di atas dahi yang kosong.
- Perbaikan v3: edit dari snapshot v2, hanya rambut yang diubah. Rambut sekarang penuh, poni tebal menutupi dahi, rambut terlihat di bawah dan di sekitar peci, peci duduk di atas rambut.
- Hasil: `workspace/imagine_media/media-generation-uji-iqro-chibi-v3-0-1b91d9ff-8176-4571-aacd-b86a5c111c0d.webp`
- Skor: Warna 2, Garis 2, Tekstur 2, Wajah 2, Pipi merona 2, Komposisi 2, Suasana 2. Total 14 dari 14.
- Keputusan: lolos, v3 menjadi versi final Uji Iqro.

## Dikunci — 2026-12-04

- Jackson menyetujui: kunci, seperti ini seterusnya.
- Versi terkunci: v1.0. Patokan kanonik: `canonical-vespa.webp` dan `canonical-iqro-v3.webp`.
- Semua gambar berikutnya memakai style bible v1.0 apa adanya, dengan wajah ref-01, rambut penuh, blush kotak lebar, dan tanpa teks atau tanda tangan dari referensi.

## Uji Vespa Objek Saja — 2026-12-04

- Permintaan: objek Vespa saja, tidak ada orang.
- Patokan: canonical-vespa.webp, gaya terkunci v1.0.
- Hasil: `workspace/imagine_media/media-generation-vespa-objek-saja-0-c06c0a5c-e197-4e85-bcd1-9c33582da2e8.webp`, disalin sebagai `canonical-vespa-objek.webp`.
- Skor objek: Warna 2, Garis 2, Tekstur 2, Komposisi 2, Suasana 2. Tidak ada orang, tidak ada teks atau tanda tangan.
- Keputusan: lolos, menjadi patokan kanonik untuk objek saja.

## Koreksi Vespa Objek v2 — 2026-12-04

- Jackson benar: spion v1 hanya 1, yang kanan hilang.
- Perbaikan v2: edit dari snapshot v1, tambah spion kanan yang sama persis dengan spion kiri, bentuk bulat, warna biru tua, tangkai dan ukuran sama. Cek detail lain: lampu bulat, dua grip stang, sein, jok, dua roda, semua lengkap.
- Hasil: `workspace/imagine_media/media-generation-vespa-objek-v2-0-e24f89f4-99e7-4ecc-93de-7ff5c64c9f7d.webp`, menggantikan `canonical-vespa-objek.webp`.
- Keputusan: lolos, v2 menjadi patokan kanonik Vespa objek.
- Pelajaran: untuk objek, selalu cek detail berpasangan, spion kiri dan kanan, sein, roda, dan grip, sebelum menyebut hasil lolos.

## Uji Selin Shirohige — 2026-12-04

- Pemicu: selin buatkan gambar shirohige dengan stylemu
- Template: 1 (satu tokoh, potret), versi dewasa
- Hasil: `workspace/imagine_media/media-generation-selin-shirohige-0-3a63f8a2-6277-49e1-a2c6-4c193370b8d6.webp`, disalin sebagai `canonical-shirohige.webp`
- Skor: Warna 2, Garis 2, Tekstur 2, Wajah 1, Pipi merona 2, Komposisi 2, Suasana 2. Total 13 dari 14.
- Paling mirip: kumis putih bulan sabit besar langsung dikenali sebagai Shirohige, rambut dan jenggot putih, tekstur krayon kasar, garis biru tua tebal, blush lebar, latar putih, bintang kuning.
- Paling perlu diperbaiki: mata tertutup karena tertawa, jadi tidak terlihat mata oval sedang. Alis berwarna biru muda, bukan biru tua seperti aturan. Masih bisa diterima karena ekspresi tertawa Shirohige.
- Keputusan: lolos.
- Catatan sejarah (2026-12-04, atas pilihan Jackson "Biarkan sebagai sejarah"): dibuat sebelum aturan tekstur flat v1.2 dan blush brush patch v1.4. Alisnya biru muda bukan biru tua, blush-nya blok, teksturnya pra-flat. Disimpan sebagai patokan sejarah, bukan patokan gaya yang berlaku sekarang.

## Uji Selin Mbah Tua Nyari Botol — 2026-12-04

- Pemicu: selin. buatin gambar full body mbah tua nyari botol
- Template: 1, dimodifikasi full body
- Hasil: `workspace/imagine_media/media-generation-selin-mbah-tua-nyari-botol-0-96b517a5-d10a-4c43-bdd8-3afe86186525.webp`, disalin sebagai `canonical-mbah-tua-nyari-botol.webp`
- Skor: Warna 2, Garis 2, Tekstur 2, Wajah 1, Pipi merona 2, Komposisi 2, Suasana 2. Total 13 dari 14.
- Paling mirip: full body lengkap dari peci hitam sampai sandal, sarung batik, baju batik biru muda, rambut dan jenggot putih penuh, tongkat kayu, botol kaca tergeletak di depan kaki, pose menutupi mata sambil mencari, tekstur krayon kasar, garis biru tua tebal.
- Paling perlu diperbaiki: mata menyipit tertutup karena sedang mencari, alis berwarna biru muda bukan biru tua. Masih bisa diterima karena ekspresi mencari.
- Keputusan: lolos.
- Catatan sejarah (2026-12-04, atas pilihan Jackson "Biarkan sebagai sejarah"): dibuat sebelum aturan tekstur flat v1.2 dan blush brush patch v1.4. Alisnya biru muda bukan biru tua, blush-nya blok, teksturnya pra-flat. Disimpan sebagai patokan sejarah, bukan patokan gaya yang berlaku sekarang.

## Uji Selin Pemulung Sampah — 2026-12-04

- Pemicu: selin. pemulung sampah
- Template: 1 (satu tokoh, potret)
- Hasil: `workspace/imagine_media/media-generation-selin-pemulung-sampah-0-dcf6a90c-e5db-44e1-9be7-5af368a83255.webp`, disalin sebagai `canonical-pemulung-sampah.webp`
- Skor: Warna 2, Garis 2, Tekstur 2, Wajah 2, Pipi merona 2, Komposisi 2, Suasana 2. Total 14 dari 14.
- Paling mirip: topi biru tua, rambut penuh, alis tebal lurus, mata oval sedang, blush lebar, jenggot tipis seperti ref-03, karung besar berisi botol plastik dan kardus, botol di tangan, tekstur krayon kasar.
- Keputusan: lolos.

## Analisis Ulang Pemulung Sampah — 2026-12-04

- Skor awal 14 dari 14 terlalu tinggi, dikoreksi setelah membandingkan lagi dengan ref-01 sampai ref-04.
- Skor yang benar: Warna 2, Garis 2, Tekstur 1, Wajah 1, Pipi merona 1, Komposisi 2, Suasana 2. Total 11 dari 14, tetap lolos karena minimal 10 dan tidak ada 0, tapi tidak lagi sempurna.
- Mata: di referensi mata berbentuk oval horizontal, iris biru tua dengan biru muda di atas dan putih mata terlihat, contoh ref-01 dan ref-03. Di pemulung mata berbentuk oval vertikal, sempit, hampir hitam pekat, tanpa putih mata dan tanpa iris biru muda. Hidung juga tidak terlihat.
- Pipi merona: di referensi blush berupa blok pink lebar dan datar yang menyeberang hidung, contoh panel tengah ref-02 dan ref-03. Di pemulung blush hanya coretan kecil diagonal di pipi, tidak menyeberang hidung, dan tidak berbentuk blok.
- Rambut dan tekstur: di referensi rambut berupa gumpalan tebal dengan sedikit highlight biru muda. Di pemulung rambut di bawah topi terlalu runcing dan berhelai tipis, melanggar aturan anti-drift. Tekstur krayon secara umum masih ada, tapi rambutnya melemahkan skor tekstur.
- Yang sudah sesuai: alis tebal lurus, jenggot tipis seperti ref-03, topi biru tua, karung berisi botol dan kardus, botol di tangan, garis biru tua tebal, palet, latar putih, dan suasana hangat.
- Perbaikan untuk versi berikutnya: paksa mata oval horizontal dengan iris biru muda dan putih mata, paksa blush blok lebar menyeberang hidung, dan paksa rambut gumpalan tebal.

## Pemulung Sampah v2 — Perbaikan Outline Tubuh — 2026-12-04

- Koreksi Jackson: outline di tubuh warnanya kurang sesuai.
- Temuan saat diperbesar: outline kepala dan karung sudah biru tua tebal, tapi bagian bawah baju tidak punya outline sama sekali, warna biru muda keabu-abuan memudar ke latar putih, jadi tubuh terlihat tidak selesai.
- Perbaikan v2: outline tubuh dibuat lengkap dan tertutup dengan biru tua #1F3A5F, termasuk hem bawah baju yang jelas, dan outline karung juga tertutup. Wajah, topi, botol, dan karung tidak diubah.
- Hasil v2: `workspace/imagine_media/media-generation-selin-pemulung-sampah-v2-0-2d0efa18-a24e-48c5-a0c6-6a42fce42458.webp`, menggantikan `canonical-pemulung-sampah.webp`.
- Skor tetap 11 dari 14, karena mata, blush, dan rambut runcing dari analisis ulang sebelumnya belum diperbaiki di v2 ini. Garis tubuh sekarang sudah sesuai.

## Uji Selin Prabowo — 2026-12-04

- Pemicu: selin. buatkan prabowo
- Template: 1 (satu tokoh, potret), versi dewasa
- Hasil: `workspace/imagine_media/media-generation-selin-prabowo-0-c0975517-f530-4f03-b134-2a7eecc0250f.webp`, disalin sebagai `canonical-prabowo.webp`
- Skor: Warna 2, Garis 2, Tekstur 2, Wajah 2, Pipi merona 2, Komposisi 2, Suasana 2. Total 14 dari 14.
- Paling mirip: mata oval horizontal dengan iris biru muda dan putih mata seperti ref-01 dan ref-03, alis tebal lurus, blush blok pink lebar menyeberang hidung, rambut abu-abu penuh, jenggot tipis seperti ref-03, outline biru tua tebal tertutup di kepala dan baju, pin bendera merah putih.
- Keputusan: lolos.

## Pembatalan Pemulung Sampah v2 — 2026-12-04

- Permintaan Jackson: outline kembalikan seperti setting awal, hapus settingan terakhir.
- Setting yang dihapus: aturan tambahan dari v2, yaitu outline tubuh harus lengkap dan tertutup dengan biru tua #1F3A5F, termasuk hem bawah baju yang jelas.
- Setting awal yang dikembalikan: garis tepi tebal tidak rata warna biru tua #1F3A5F, garis dalam kulit dan pakaian memakai merah oranye tipis, tanpa paksaan outline tertutup atau hem bawah. Itu aturan asli di style bible, dan tidak boleh ditambah lagi tanpa persetujuan Jackson.
- Tindakan: `canonical-pemulung-sampah.webp` dikembalikan ke v1, catatan uji di Ruang dikembalikan ke v1. File v2 tetap tersimpan di `workspace/imagine_media/media-generation-selin-pemulung-sampah-v2-0-2d0efa18-a24e-48c5-a0c6-6a42fce42458.webp`, tapi tidak lagi dipakai sebagai patokan.
- Skor pemulung kembali ke hasil analisis ulang: 11 dari 14.

## Uji Selin Mie Ayam — 2026-12-04

- Pemicu: selin buatkan gambar semangkuk mie ayam
- Template: objek saja, seperti Vespa objek
- Hasil: `workspace/imagine_media/media-generation-selin-mie-ayam-0-65d49b08-691c-41d0-8308-523145b7b22d.webp`, disalin sebagai `canonical-mie-ayam.webp`
- Skor objek: Warna 2, Garis 2, Tekstur 2, Komposisi 2, Suasana 2. Total 10 dari 10 untuk objek, tidak ada wajah atau pipi untuk dinilai.
- Paling mirip: mangkuk putih bergaris biru muda dengan outline biru muda keabu-abuan sesuai aturan outline adaptif, mie kuning, ayam potong dadu oranye coklat, daun bawang hijau, sumpit coklat sepasang lengkap, sendok, bintang kuning, tekstur krayon kasar, latar putih.
- Keputusan: lolos.

## Uji Selin Komik Makan Nasi — 2026-12-04

- Pemicu: selin, three-panel cute chibi comic, panel 1 makan nasi, panel 2 extreme close-up masukin sesuap nasi ke mulut, panel 3 sendawa Alhamdulillah
- Template: 3 (komik 3 panel)
- Hasil: `workspace/imagine_media/media-generation-selin-komik-makan-nasi-0-59a1c625-f3ca-4180-b399-4555de2f8a68.webp`, disalin sebagai `canonical-komik-makan-nasi.webp`
- Skor: Warna 2, Garis 2, Tekstur 2, Wajah 2, Pipi merona 2, Komposisi 2, Suasana 2. Total 14 dari 14.
- Paling mirip: panel 2 close-up ekstrem seperti ref-02, blush blok pink lebar menyeberang hidung, hati putih kecil di antara wajah, sendok menyuapi nasi, panel 3 sendawa dengan tulisan Alhamdulillah yang dieja benar, outline adaptif kulit merah oranye dan rambut biru tua.
- Keputusan: lolos.

## Uji Selin Potong Rambut — 2026-12-04

- Pemicu: selin, deskripsi ref-01 potong rambut
- Template: 4 (dua tokoh, pose lucu dan ekspresif), dimodifikasi full body
- Hasil: `workspace/imagine_media/media-generation-selin-potong-rambut-0-a4bd0cf1-de2a-47db-92ba-c7496f9634c1.webp`, disalin sebagai `canonical-potong-rambut-repro.webp`
- Skor: Warna 2, Garis 2, Tekstur 2, Wajah 2, Pipi merona 2, Komposisi 2, Suasana 2. Total 14 dari 14.
- Paling mirip: anak laki-laki kesal dan fokus dengan hidung merah bulat, anak perempuan menunduk dengan pipi merona, alat potong hitam sederhana, outline adaptif kulit merah oranye, rambut biru tua, kaos putih biru muda, baju coklat, tanpa foto inset dan tanpa tulisan hiragana.
- Keputusan: lolos.

## Uji Selin Pasangan Hijab Peci — 2026-12-04

- Pemicu: selin, foto pasangan diubah ke gaya Selin
- Template: 2 (pasangan)
- Hasil: `workspace/imagine_media/media-generation-selin-pasangan-hijab-peci-0-83a67366-e276-4dba-a2f1-d4495287a3fa.webp`, disalin sebagai `canonical-pasangan-hijab-peci.webp`
- Skor: Warna 2, Garis 2, Tekstur 2, Wajah 2, Pipi merona 1, Komposisi 2, Suasana 2. Total 13 dari 14.
- Paling mirip: perempuan hijab biru tua dan kacamata bulat, kaos putih dengan lengan panjang hitam, laki-laki peci hitam dengan rambut biru tua terlihat di samping, kaos putih lengan dan kerah turquoise, jenggot tipis seperti ref-03, latar putih dan sparkle kuning, tanpa latar foto dan tanpa watermark.
- Kurang: blush laki-laki masih goresan diagonal dan blush perempuan kecil, bukan blok pink lebar menyeberang hidung seperti ref-01 dan ref-03.
- Keputusan: lolos.

## Uji Selin Pasangan Hijab Peci v2 — 2026-12-04

- Pemicu: Jackson mengoreksi v1, pakaian kurang tekstur krayon
- Perbaikan: hanya tekstur pakaian, dari referensi ref-01 dan ref-03
- Hasil: `workspace/imagine_media/media-generation-selin-pasangan-hijab-peci-v2-0-27bfda8e-7e2a-4280-8e68-4ac136f49ce6.webp`, menggantikan `canonical-pasangan-hijab-peci.webp`
- Skor: Warna 2, Garis 2, Tekstur 2, Wajah 2, Pipi merona 1, Komposisi 2, Suasana 2. Total 13 dari 14.
- Yang berubah: kaos putih kini penuh goresan krayon biru muda diagonal, lengan turquoise dan lengan panjang hitam kini bertekstur krayon kasar, bukan isi datar halus seperti v1. Wajah, pose, dan warna tetap sama.
- Kurang: blush masih goresan diagonal dan kecil, bukan blok pink lebar menyeberang hidung.
- Keputusan: lolos.

## Uji Selin Pasangan Hijab Peci v3 — 2026-12-04

- Pemicu: koreksi tekstur Jackson, bukan krayon tapi flat, patokan ref-06
- Perbaikan: hanya tekstur, dari v1, bukan dari v2 yang salah arah dengan bintik krayon
- Hasil: `workspace/imagine_media/media-generation-selin-pasangan-hijab-peci-v3-0-297abf4c-866c-48f9-91fb-de24afbe1a64.webp`, menggantikan `canonical-pasangan-hijab-peci.webp`
- Skor: Warna 2, Garis 2, Tekstur 2, Wajah 2, Pipi merona 1, Komposisi 2, Suasana 2. Total 13 dari 14, dengan rubrik tekstur baru patokan flat.
- Yang berubah: peci hitam, hijab biru tua, kaos putih, lengan turquoise, dan lengan panjang hitam kini blok warna datar padat tanpa grain dan tanpa bintik, tepi agak kasar, bayangan bentuk datar biru muda. Goresan krayon diagonal di kaos v2 sudah hilang.
- Kurang: blush masih goresan diagonal dan kecil, bukan blok pink lebar menyeberang hidung.
- Keputusan: lolos.

## Uji Selin Mr Crap — 2026-12-04

- Pemicu: selin, buatkan gambar wajah mr crap
- Template: 1 (satu tokoh, potret)
- Hasil: `workspace/imagine_media/media-generation-selin-mr-crap-0-e1586a03-3f64-45aa-915c-1c0641e5c2fd.webp`, disalin sebagai `canonical-mr-crap.webp`
- Skor: Warna 2, Garis 2, Tekstur 2, Wajah 2, Pipi merona 2, Komposisi 2, Suasana 2. Total 14 dari 14, dengan rubrik tekstur flat v1.2.
- Paling mirip: laki-laki dewasa chibi, rambut biru tua pendek, alis tebal miring kesal, mata oval horizontal, blush blok pink lebar menyeberang hidung, jenggot tipis seperti ref-03, tekstur flat padat tanpa grain dan tanpa krayon, outline adaptif kulit merah oranye.
- Keputusan: lolos.

## Uji Selin Mr Crap v2 — 2026-12-04

- Pemicu: Jackson mengoreksi blush, dibikin diagonal saja seperti foto pasangan hijab-peci
- Perbaikan: hanya blush, dari v1
- Hasil: `workspace/imagine_media/media-generation-selin-mr-crap-v2-0-29afe355-c04a-492f-a0c9-c3df869669c3.webp`, menggantikan `canonical-mr-crap.webp`
- Skor: Warna 2, Garis 2, Tekstur 2, Wajah 2, Pipi merona 2, Komposisi 2, Suasana 2. Total 14 dari 14, dengan rubrik blush baru diagonal saja.
- Yang berubah: blush blok persegi lebar dan garis horizontal di v1 diganti 4 goresan pendek diagonal di tiap pipi dan 4 goresan diagonal kecil di batang hidung, seperti laki-laki di foto pasangan hijab-peci v3. Wajah, rambut, dan pakaian tetap sama.
- Keputusan: lolos.

## Uji Selin Mr Crap v3 — 2026-12-04

- Pemicu: Jackson mengoreksi lagi, blush brush seperti foto pasangan hijab-peci v3, jangan kotak dan jangan cuma garis diagonal
- Perbaikan: hanya blush, dari v2
- Hasil: `workspace/imagine_media/media-generation-selin-mr-crap-v3-0-a60ff260-dafb-4768-9976-4ee6ad34c765.webp`, menggantikan `canonical-mr-crap.webp`
- Skor: Warna 2, Garis 2, Tekstur 2, Wajah 2, Pipi merona 2, Komposisi 2, Suasana 2. Total 14 dari 14, dengan rubrik blush baru brush patch.
- Yang berubah: garis diagonal tipis di v2 diganti bercak pink lembut dari kumpulan goresan kuas diagonal pendek di tiap pipi dan di batang hidung, tepi lembut dan tidak rata, seperti laki-laki di foto pasangan hijab-peci v3. Bukan blok persegi, bukan garis tipis saja. Wajah, rambut, dan pakaian tetap sama.
- Keputusan: lolos.

## Uji Selin Kucing Gemuk Makan Ikan — 2026-12-04

- Pemicu: Jackson menerima tawaran arah lain setelah SpongeBob dan spons tidak bisa dibuat, lalu memilih kucing chibi gemuk makan ikan
- Hasil: `workspace/imagine_media/media-generation-selin-kucing-gemuk-v2-0-6d24bc79-e2cf-46ee-8224-deafb85eda68.webp`, disimpan sebagai `canonical-kucing-gemuk.webp`
- Skor v1: Warna 2, Garis 2, Tekstur 2, Wajah 1, Pipi merona 1, Komposisi 2, Suasana 2. Total 12 dari 14, lolos, tapi blush v1 cuma garis diagonal tipis, bukan brush patch.
- Skor v2: Warna 2, Garis 2, Tekstur 2, Wajah 1, Pipi merona 2, Komposisi 2, Suasana 2. Total 13 dari 14, lolos.
- Yang berubah di v2: hanya blush, dari garis diagonal tipis menjadi bercak kuas pink lembut di tiap pipi dan di batang hidung, seperti Mr Crap v3.
- Wajah 1 karena mata tertutup senang, tanpa iris terlihat, seperti Shirohige dan Mbah tua. Alis tetap tebal lurus.
- Keputusan: lolos.

## Uji Selin Anjing Pomeranian — 2026-12-04

- Pemicu: Jackson bilang kucing gemuk hasilnya kureng, ga kayak gambar anjing di ref-06, lalu setuju dibuatkan anjingnya
- Hasil: `workspace/imagine_media/media-generation-selin-anjing-pomeranian-0-217b95fe-e011-40f4-bc62-a6aac33f13ff.webp`, disimpan sebagai `canonical-anjing-pomeranian.webp`
- Skor: Warna 2, Garis 2, Tekstur 2, Wajah 2, Pipi merona 2, Komposisi 2, Suasana 2. Total 14 dari 14, lolos.
- Yang benar: mata bulat besar biru tua terbuka dengan titik highlight putih, hidung hati biru tua, mulut kecil, lidah merah kecil, bulu coklat berlapis 2-3 tone dengan goresan pendek gelap arah bulu, siluet lebat bergerigi, telinga tegak. Anjingnya tanpa blush, seperti di ref-06, jadi pipi dinilai 2 dengan catatan itu, seperti uji objek sebelumnya.
- Keputusan: lolos, patokan kanonik hewan berbulu.

## Uji Selin Kucing v3/v4 — 2026-12-04

- Pemicu: Jackson mengetik "selin kucing" setelah kucing v2 dinilai kureng dibanding anjing ref-06
- Hasil: `workspace/imagine_media/media-generation-selin-kucing-v4-0-93fa94d7-a488-49d9-9101-00ca3ecb8881.webp`, menggantikan `canonical-kucing-gemuk.webp`
- Skor v3: Warna 2, Garis 2, Tekstur 2, Wajah 2, Pipi merona 1, Komposisi 2, Suasana 2. Total 13 dari 14, lolos. Mata sudah terbuka dengan iris dan highlight, bulu sudah berlapis seperti anjing, tapi blush masih garis diagonal tipis.
- Skor v4: Warna 2, Garis 2, Tekstur 2, Wajah 2, Pipi merona 2, Komposisi 2, Suasana 2. Total 14 dari 14, lolos.
- Yang berubah di v4: hanya blush, dari garis diagonal tipis menjadi bercak kuas pink lembut di tiap pipi dan di batang hidung, seperti Mr Crap v3.
- Keputusan: lolos, patokan kanonik kucing yang benar.

## Uji Selin Buaya — 2026-12-10

- Pemicu: Wulan mengetik "Selin. buat gambar buaya"
- Hasil: `workspace/imagine_media/media-generation-selin-buaya-0-e0df9227-be58-4bd9-9466-1bbd350a2eb8.webp`
- Skor: Warna 2, Garis 2, Tekstur 2, Wajah 1, Pipi merona 2, Komposisi 2, Suasana 2. Total 13 dari 14, lolos.
- Paling mirip: blush brush patch pink jelas di pipi dan moncong, blok warna hijau datar padat, latar putih polos bersih.
- Paling perlu diperbaiki: mata agak besar dan bulat, belum oval sedang seperti patokan ref-01.
- Keputusan: lolos, tapi belum disimpan sebagai kanonik — menunggu keputusan Wulan: simpan sebagai kanonik, atau buat ulang dengan mata yang lebih kecil.
- Catatan: dicatat di log uji skill ini pada 2026-12-10 dan di Ruang sebagai Uji Selin Buaya, id 19.

## Uji Selin Madara Duduk v1 — 2026-12-10

- Pemicu: Wulan mengetik "selin. gambar madara di Naruto, pose duduk dengan stylemu"
- Referensi yang dipakai: ref-09-pemain-cello-di-taman.webp, sebagai patokan full body proporsi natural
- Hasil: `workspace/imagine_media/media-generation-selin-madara-duduk-0-b83ff7ea-bae6-4ad0-9430-76e6ca0469eb.webp`
- Skor: Warna 2, Garis 1, Tekstur 1, Wajah 2, Pipi merona 1, Komposisi 2, Suasana 1. Total 10 dari 14, lolos tipis.
- Paling mirip: Madara langsung dikenali — rambut hitam panjang berduri, mata Sharingan merah, armor merah, pose duduk bersila, proporsi natural bukan chibi.
- Paling perlu diperbaiki: garis terlalu bersih, tipis, dan cenderung hitam seperti vektor, bukan outline adaptif yang agak kasar seperti di referensi. Tekstur terlalu rapi. Blush masih garis diagonal tipis saja, belum brush patch seperti ref-08.
- Keputusan: lolos tipis, dicatat di Ruang sebagai Uji Selin Madara Duduk, id 20.

## Uji Selin Madara Villain Duduk v2 — 2026-12-10

- Pemicu: Wulan mengetik "selin. gambar madara di Naruto, pose duduk villain dengan stylemu. lengkap dengan detail dan shading pencahayaan nya"
- Referensi yang dipakai: ref-09-pemain-cello-di-taman.webp
- Hasil: `workspace/imagine_media/media-generation-selin-madara-villain-duduk-0-2054c143-8c5f-46ba-b29c-5f2690536d50.webp`
- Skor: Warna 2, Garis 1, Tekstur 1, Wajah 2, Pipi merona 2, Komposisi 2, Suasana 2. Total 12 dari 14, lolos.
- Paling mirip: pose duduk villain jelas — satu lutut naik, satu tangan di lutut, satu tangan di tanah, senyum tipis percaya diri, mata Sharingan merah, armor merah detail dengan pengikat emas, shading datar lengkap: tone terang di atas armor dan rambut, tone gelap di bawah.
- Paling perlu diperbaiki: garis masih terlalu bersih, tipis, dan cenderung hitam seperti lineart anime, bukan outline adaptif agak kasar seperti di referensi. Tekstur tepi terlalu rapi seperti vektor.
- Keputusan: lolos, dicatat di Ruang sebagai Uji Selin Madara Villain Duduk v2, id 21. Wulan menilai hasilnya masih tidak seperti referensi, lalu meminta dibuat ulang dengan analisis referensi dulu.

## Uji Selin Madara Villain Duduk v3 — 2026-12-10

- Pemicu: Wulan mengetik "ulangi. ga kayak referensi. selin. selalu sertakan, analisis referensi gambar dulu sebelum membuat gambar baru."
- Analisis referensi sebelum membuat: ref-07 duduk dan outline kulit merah oranye, ref-08 blush 3-4 goresan diagonal pendek dan rambut gumpalan tebal dengan highlight datar, ref-09 full body kepala sekitar 1/7 tinggi tubuh. Dua Madara sebelumnya salah karena garis hitam tipis bersih seperti lineart anime, rambut berduri tajam, dan armor terlalu detail.
- Referensi yang dipakai: ref-08-wanita-dan-kura-kura.webp dan ref-07-keluarga-piknik-di-taman.webp
- Hasil: `workspace/imagine_media/media-generation-selin-madara-villain-duduk-v3-0-d6751a0b-1c4f-4d74-a2b6-1904e96c478f.webp`
- Skor: Warna 2, Garis 2, Tekstur 2, Wajah 1, Pipi merona 2, Komposisi 1, Suasana 2. Total 12 dari 14, lolos.
- Paling mirip: rambut jadi gumpalan tebal dengan highlight datar abu-abu seperti ref-08, outline adaptif berwarna dan tepi agak kasar bukan lineart anime hitam bersih, blush goresan diagonal pendek seperti ref-08, armor merah disederhanakan jadi plat datar, shading datar.
- Paling perlu diperbaiki: wajah ada garis hitam kecil di dagu yang terlihat seperti jenggot, bukan bagian gaya. Komposisi kaki kiri terpotong di tepi kiri gambar.
- Keputusan: lolos, Wulan menyatakan sudah pas. Dicatat di Ruang sebagai Uji Selin Madara Villain Duduk v3, id 22.
