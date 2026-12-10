# MARAI — Spesifikasi Prototipe Stasiun 1
**Versi 1.0 • 10 Desember 2026** · Pelengkap `docs/konsep-marai-v1.2.md`

Dokumen ini menjawab 20 celah yang ditemukan saat implementasi dimulai. Nomornya mengikuti daftar celah tersebut. Untuk keperluan implementasi prototipe, keputusan di sini **berlaku di atas** dokumen konsep bila keduanya berbeda. Isinya akan digabung ke dokumen konsep pada revisi berikutnya.

Tanda yang dipakai:
- **[KEPUTUSAN]** — keputusan teknis atau desain; langsung diterapkan.
- **[DRAF]** — teks konten baru; dipakai di prototipe, tetapi perlu ditelaah Raisa atau ahli sebelum rilis.
- **[KONFIRMASI RAISA]** — dipakai nilai sementara sampai Raisa memutuskan.

---

## A. Menghambat prototipe

### 1. Isi Cek Awal versi pendek [KEPUTUSAN]
- Prototipe memakai **6 kasus, satu per ranah**: A1.1, A2.1, A3.1, A4.1, A5.1, A6.1.
- Ke-12 kasus Set A tetap disimpan di JSON. Kasus yang dipakai dipilih lewat konfigurasi, misalnya `src/content/config.json` → `"cekAwalItems": ["A1.1", "A2.1", "A3.1", "A4.1", "A5.1", "A6.1"]`.
- Produk penuh memakai 12 kasus. Perbandingan Cek Awal–Cek Akhir belum dibangun di prototipe.
- Sebaran kunci keenam kasus: A2/B2/C2. Kunci menjadi opsi terpanjang pada 2 dari 6 kasus.

### 2. Versi kasus ringan S1-R2 [KEPUTUSAN + DRAF]
**Aturan:**
- Versi ringan adalah **varian dari rintangan yang sama**: `id: "S1-R2"`, `variant: "ringan"`. Satu rintangan hanya punya satu catatan poin (maks. 100), dari varian mana pun yang dimainkan pertama.
- Varian dipilih di layar pemberitahuan topik, **sebelum** kasus ditampilkan. Setelah pengiriman pertama, varian tidak dapat diganti.
- Ringkasan stasiun tidak menyebut varian yang dipilih.
- Kartu Halte Jeda, solusi, dan nilai dipakai bersama kedua varian.

**Teks pemberitahuan topik:** “Rintangan berikutnya membahas tekanan teman, alkohol, dan permintaan foto pribadi. Kamu bisa memilih versi kasus yang lebih ringan dengan pelajaran yang sama. Tiket dan bintangmu tidak terpengaruh.” Tombol: **Lanjutkan kasus** · **Pilih versi ringan**.

#### S1-R2-ringan. Batas yang perlu dihormati (versi ringan)
**Kasus:** Teman sekelas mendesaknya ikut membolos untuk menonton konser bersama. Seseorang yang dekat dengannya meminta kata sandi akun media sosialnya sebagai bukti sayang. Ia takut dijauhi jika menolak.

**Pertanyaan:** Respons paling aman dan menghormati diri adalah …
- A. Menolak dengan jelas, menjaga privasi akunnya, dan mencari teman yang mendukungnya.
- B. Memberikan kata sandi sekali saja asalkan ia berjanji tidak membuka pesan pribadinya.
- C. Ikut membolos sekali ini saja agar tetap diterima dan tidak dibicarakan kelompoknya.
- D. Menolak memberikan kata sandi, tetapi ikut membolos agar tidak dijauhi teman-temannya.

**Kunci: A.**

**Umpan balik per opsi:**
- A: “Tepat. Kamu menjaga dua batas sekaligus dan tetap mencari dukungan.”
- B: “Kata sandi memberi akses penuh. Janji tidak membuka pesan bukan perlindungan, dan akses itu bisa dipakai untuk mengontrol.”
- C: “Pilihan ini mendahulukan penerimaan kelompok di atas tanggung jawab dan keselamatanmu.”
- D (*setengah benar*): “Satu batas sudah kamu jaga, tetapi batas yang lain kamu lepaskan karena tekanan.”

**Pilihan alasan:** (1) Persetujuan harus selalu bebas dari tekanan, dan setiap batas pribadi berhak dihormati. (2) Tekanan dari orang terdekat menunjukkan bahwa mereka benar-benar peduli padanya. (3) Berbagi kata sandi dengan orang dekat adalah hal yang wajar dan tidak berisiko. **Kunci alasan: 1.**

**Umpan balik per alasan:**
- (1): “Tepat. Rasa sayang dan pertemanan tidak memberi hak untuk memaksa.”
- (2): “Kepedulian tidak datang bersama paksaan. Tekanan justru mengabaikan pilihanmu.”
- (3): “Kata sandi membuka data pribadimu dan data orang lain yang berkirim pesan denganmu, sehingga mudah disalahgunakan.”

**Pembahasan:** Kedekatan tidak memberi hak untuk memaksa. Akses penuh ke akun dapat dipakai untuk memantau dan mengontrol, bahkan dalam hubungan yang terasa baik. Tekanan sebaya juga bisa membuat seseorang mengorbankan tanggung jawab dan keselamatannya. Laki-laki maupun perempuan berhak menetapkan batas.

**Solusi:** latih kalimat “Aku tidak nyaman dan tidak bersedia”; tawarkan cara lain untuk menunjukkan kepercayaan, misalnya terbuka tentang perasaan; cari teman atau orang dewasa tepercaya yang mendukung. **Nilai:** menghormati, amanah, menjaga diri.

### 3. Kartu materi Halte Jeda [KEPUTUSAN + DRAF]
- **Satu kartu per rintangan**, 40–70 kata: judul, tiga poin singkat, dan satu kalimat ajakan.
- Kartu **tidak boleh membocorkan kunci**. Isinya mengingatkan cara berpikir, bukan jawabannya.
- Kartu S1-R2 dipakai bersama oleh kedua varian.

**S1-R1 — Mengenal arah diri**
- Keputusan masa depan dimulai dari mengenal minat, kemampuan, dan kebutuhanmu.
- Masukan orang lain penting, tetapi suaramu sendiri juga perlu ada.
- Musyawarah dengan orang tepercaya membantu melihat pilihan dengan lebih jernih.

*Coba baca lagi kasusnya: langkah mana yang menggabungkan mengenal diri dan berdiskusi?*

**S1-R2 — Batas pribadi**
- Kamu berhak berkata tidak, bahkan kepada orang yang dekat denganmu.
- Menjaga satu batas tetapi melepas batas lain karena tekanan belum menyelesaikan masalah.
- Teman pendukung dan rencana pulang yang aman membantu saat situasi menekan.

*Coba baca lagi: pilihan mana yang menjaga semua batasmu?*

**S1-R3 — Tidak harus sempurna**
- Nilai ujian tidak menentukan nilai dirimu.
- Meminta bantuan lebih awal bukan tanda gagal; itu langkah yang bertanggung jawab.
- Layanan kesehatan dan konselor menjaga kerahasiaan sesuai aturan.

*Coba baca lagi: apakah menunggu sampai “mampu sendiri” membantu atau menunda pertolongan?*

### 4. Urutan menjawab dan munculnya pembahasan [KEPUTUSAN]
**Rintangan perjalanan:**
1. **Tahap tindakan.** Pemain memilih satu opsi lalu menekan **Kirim**.
   - Jika keliru, tampilkan **hanya umpan balik opsi yang dipilih**. Kunci tidak ditampilkan. Opsi itu ditandai “sudah dicoba”, dinonaktifkan, dan tetap terlihat. Hitungan keliru +1.
   - Jika benar, tampilkan umpan balik kunci (butir 5), lalu tombol **Lanjut ke alasan**. Hitungan keliru direset.
2. **Tahap alasan.** Pilihan alasan baru muncul setelah tindakan benar. Aturannya sama dengan tahap tindakan.
3. **Pembahasan lengkap** muncul setelah tindakan dan alasan benar: umpan balik semua opsi, pembahasan kunci, solusi praktis, nilai, dan sumber.
4. Dua pengiriman keliru berturut-turut, baik di tahap tindakan maupun alasan, memunculkan Halte Jeda. Setelahnya, pemain kembali ke **tahap yang sama** dalam rintangan aktif. Opsi yang sudah dicoba tetap nonaktif.
5. Poin: tindakan 60 bila pengiriman pertama tahap tindakan benar; alasan 40 bila pengiriman pertama tahap alasan benar.

**Cek Awal dan Cek Akhir:**
- Setiap kasus dijawab satu kali: tindakan, lalu alasan. Alasan **tetap ditanyakan** meskipun tindakan keliru, karena keduanya dinilai.
- Tidak ada umpan balik per kasus. Hasil dan pembahasan Cek Awal dibuka di akhir perjalanan. Untuk Cek Akhir, keduanya ditampilkan setelah semua kasus dijawab.
- Tidak ada Halte Jeda di evaluasi.

### 5. Umpan balik untuk jawaban benar [KEPUTUSAN + DRAF]
Setiap opsi kunci dan alasan kunci punya **satu kalimat umpan balik sendiri** (field `feedback`, sama seperti opsi lain). Kalimat ini muncul saat jawaban benar. Teks “Kunci: …” di dokumen konsep menjadi `explanation`, yang ditampilkan di pembahasan lengkap.

**Rintangan Stasiun 1:**
| Butir | Umpan balik tindakan benar | Umpan balik alasan benar |
|---|---|---|
| S1-R1 | “Tepat. Mengenal diri dan berdiskusi dengan orang tepercaya membuat arahmu lebih jelas.” | “Tepat. Keputusan yang baik berangkat dari nilai, kemampuan, dan informasi tentang dirimu.” |
| S1-R2 | “Tepat. Kamu menjaga batas, privasi, dan keselamatanmu sekaligus.” | “Tepat. Persetujuan hanya bermakna bila bebas dari tekanan.” |
| S1-R3 | “Tepat. Langkah kecil dan bantuan sejak awal lebih aman daripada memendam sendiri.” | “Tepat. Dukungan dan informasi tepercaya membantu keputusan yang sehat.” |

Umpan balik untuk opsi dan alasan yang keliru memakai teks “Umpan balik” di Bagian 7 dokumen konsep, dipecah per opsi.

**Set A — umpan balik per alasan dan kalimat kunci.** Dipakai saat pembahasan Cek Awal dibuka. Umpan balik opsi keliru diambil dari baris “Kunci: …” di Bagian 11.

| Butir | Kalimat kunci tindakan | Alasan (1) | Alasan (2) | Alasan (3) |
|---|---|---|---|---|
| A1.1 | Kedua pihak perlu dinilai; tampak sehat belum tentu tanpa masalah. | ✓ Kondisi tanpa gejala tetap bisa ada. | Kesehatan prakonsepsi menyangkut kedua pihak. | Satu pengukuran tidak mewakili penilaian menyeluruh. |
| A1.2 | Hasil awal perlu ditelusuri penyebabnya dan kedua pihak diperiksa. | Hb rendah punya banyak penyebab, termasuk talasemia. | Skrining bukan penentu kelayakan menikah. | ✓ Konfirmasi dan penelusuran penyebab dilakukan tenaga kesehatan. |
| A2.1 | Jeda yang disepakati memberi ruang tenang tanpa menghentikan dialog. | Jeda singkat yang disepakati justru mencegah konflik membesar. | ✓ Jeda diikuti pembicaraan lanjutan. | Diam tanpa batas waktu adalah pola menghukum. |
| A2.2 | Mengenali perasaan dan mencari dukungan membantu menghadapi tekanan. | Mengikuti linimasa orang lain tidak menyelesaikan perasaan tertinggal. | Perasaan yang umum tetap layak dibicarakan. | ✓ Dukungan dan pengelolaan pemicu membantu. |
| A3.1 | Keterbukaan membuat rencana keuangan bersama menjadi mungkin. | ✓ Keputusan bersama butuh informasi yang jujur. | Menyelesaikan sendiri menghilangkan suara pasangan. | Konflik bisa dikelola; menghindar menambah risiko. |
| A3.2 | Pengeluaran baru disesuaikan dengan sisa anggaran agar tidak defisit. | Utang baru untuk menutup kekurangan memperbesar beban. | Anggaran kesehatan tetap penting di usia berapa pun. | ✓ Pengeluaran mengikuti sisa anggaran. |
| A4.1 | Pembagian tugas ditinjau ulang saat kondisi berubah. | Kesepakatan yang baik dapat disesuaikan. | ✓ Kondisi dan kapasitas menentukan pembagian. | Keterampilan rumah tangga dipelajari, tidak ditentukan jenis kelamin. |
| A4.2 | Beban yang tidak terlihat juga dihitung dan dibagi. | ✓ Merencanakan dan mengingat juga pekerjaan. | Pekerjaan rumah tangga mencakup tugas yang tidak terlihat. | Kelelahan menunjukkan beban yang tidak seimbang. |
| A5.1 | Keputusan bersama tidak menghapus otonomi tubuh dan pilihan. | Diam dan menurut menghilangkan suara satu pihak. | Menafkahi tidak memberi hak menentukan semua pilihan. | ✓ Pendapatan tidak memberi hak mengontrol. |
| A5.2 | Merawat anak adalah tanggung jawab kedua orang tua. | Terlibat merawat anak tidak mengurangi wibawa. | ✓ Tanggung jawab dan martabat orang tua setara. | Merawat anak tidak ditentukan jenis kelamin. |
| A6.1 | Klaim kesehatan diperiksa dulu; obat tidak dihentikan tanpa konsultasi. | Testimoni tidak menggantikan bukti dan penilaian klinis. | Niat baik tidak mencegah dampak informasi yang salah. | ✓ Periksa sumber dan bukti sebelum mengikuti atau membagikan. |
| A6.2 | Tabayyun: periksa konteks dan tanyakan kepada ahli yang kompeten. | ✓ Kutipan tanpa konteks perlu ditelaah. | Potongan ayat dapat disalahgunakan bila konteksnya hilang. | Mempermalukan orang tidak memperbaiki informasi. |

Tanda ✓ menunjukkan alasan kunci. Teks di kolom alasan dipakai sebagai umpan balik saat alasan itu dipilih.

### 6. Pembuka Stasiun 1 [DRAF + KONFIRMASI RAISA]
Nama karakter ditulis sebagai token `{namaP}` (perempuan) dan `{namaL}` (laki-laki), diambil dari satu file konten. **Nilai sementara untuk prototipe: Nala dan Raka**, sampai Raisa menetapkan nama (butir 17).

**Latar:** peron Stasiun Garut, pagi hari, dengan Gunung Papandayan terlihat di kejauhan.

| Pembicara | Teks |
|---|---|
| {namaP} | “Akhirnya sampai di Garut! Lihat, Papandayan kelihatan jelas dari sini.” |
| {namaL} | “Iya. Tapi jujur, aku masih bingung mau ke mana setelah lulus.” |
| {namaP} | “Aku juga kadang ragu. Kata guruku, ragu itu bagian dari proses mengenal diri.” |
| {namaL} | “Mungkin seperti mendaki, ya. Pelan-pelan, satu langkah dulu.” |
| {namaP} | “Yuk, kita coba bareng. Kamu juga ikut bantu kami memilih, ya!” |

**Tujuan belajar (satu kalimat):** “Di Stasiun Garut, kamu berlatih mengenali dirimu, menjaga batas pribadi, dan berani meminta bantuan.”

**Materi pembuka:** pakai paragraf “Materi pembuka” Stasiun 1 di Bagian 7, ditampilkan bertahap per kalimat.

---

## B. Aturan yang ambigu

### 7. “Lewati” di Halte Jeda [KEPUTUSAN]
**Ya, melewati Halte Jeda mereset hitungan keliru**, sama seperti menyelesaikannya. Halte Jeda yang dilewati tetap dihitung sudah muncul.

### 8. S1-R3 tanpa pengecoh setengah benar [KEPUTUSAN]
**Format benar–salah dikecualikan** dari Lampiran B butir 4 (pengecoh setengah benar). Aturan rasio panjang opsi tetap berlaku. Di JSON, tandai dengan `format: "true-false"`. Pemeriksa melewati aturan pengecoh setengah benar untuk format ini.

### 9. Ambang pemeriksa soal [KEPUTUSAN]
Usulan Claude Code diterima:
| Aturan | Ambang |
|---|---|
| Rasio panjang opsi (tindakan dan alasan) | ≤ 1,2, dihitung per soal |
| Kunci menjadi opsi terpanjang | ≤ ceil(n/3) soal per set |
| Penumpukan posisi kunci | satu huruf ≤ 50% kunci dalam satu set; dicek bila n ≥ 4 |
| Pengecoh setengah benar | tepat satu per rintangan pilihan ganda; tidak berlaku untuk benar–salah dan evaluasi |

**Definisi set:** ke-13 rintangan dihitung sebagai **satu set**, tidak per stasiun. Set A dan Set B masing-masing satu set. Varian ringan hanya dicek rasio panjangnya dan tidak ikut perhitungan sebaran.

Kondisi saat ini lolos semua: rintangan 4/13 kunci terpanjang (batas 5), Set A 4/12 (batas 4), Set B 2/12. Tidak ada huruf yang melebihi 50%.

### 10. Ranah untuk rintangan [KEPUTUSAN]
**Ya, setiap rintangan dipetakan ke ranah.** Field `domains: [utama, tambahan?]`. Ranah utama dipakai untuk menghubungkan hasil Cek Akhir dengan rintangan yang layak dibaca ulang.

| Rintangan | Ranah utama | Ranah tambahan |
|---|---|---|
| S1-R1 | Mental dan emosional | — |
| S1-R2 | Fisik dan kesehatan reproduksi | Mental dan emosional |
| S1-R3 | Mental dan emosional | Fisik dan kesehatan reproduksi |
| S2-R1 | Mental dan emosional | Ekonomi |
| S2-R2 | Mental dan emosional | — |
| S2-R3 | Mental dan emosional | Kesetaraan gender |
| S3-R1 | Fisik dan kesehatan reproduksi | — |
| S3-R2 | Kesetaraan gender | Mental dan emosional |
| S3-R3 | Ekonomi | Tanggung jawab berumah tangga |
| S4-R1 | Literasi digital | — |
| S4-R2 | Literasi digital | Mental dan emosional |
| S4-R3 | Literasi digital | Ekonomi |
| S4-R4 | Kesetaraan gender | Tanggung jawab berumah tangga |

Ranah tanggung jawab berumah tangga hanya muncul sebagai ranah utama di evaluasi (A4, B4). Rintangan yang terkait dengannya adalah S3-R3 dan S4-R4.

### 11. Satuan panjang opsi [KEPUTUSAN]
**Per karakter**, dihitung setelah `trim()`, memakai jumlah code point Unicode (`[...text].length`). Huruf opsi (“A. ”) tidak ikut dihitung.

### 12. Ulang stasiun sukarela [KEPUTUSAN]
- Halte Jeda **tetap muncul** saat latihan ulang, karena fungsinya dukungan, bukan hukuman.
- Hasil latihan **ditampilkan di akhir latihan** (“Latihan: 2 dari 3 rintangan benar pada percobaan pertama”), tetapi **tidak disimpan** dan tidak memengaruhi poin, bintang, tiket, atau rekomendasi.
- Peristiwa cerita tidak diputar ulang saat latihan.

---

## C. Konten pendukung

### 13. Kontak bantuan [DRAF — tinjau ulang menjelang rilis]
Disimpan di `src/content/help-contacts.json`. Setiap entri memuat `name`, `channels`, `scope`, `hours`, `source`, `reviewedAt`.

| Layanan | Kanal | Cakupan | Jam | Sumber |
|---|---|---|---|---|
| SAPA 129 (KemenPPPA) | Telepon 129; WhatsApp 08111129129 | Kekerasan terhadap perempuan dan anak | Perlu dicek | laporsapa129.kemenpppa.go.id |
| Healing119 (Kemenkes) | Telepon 119; WhatsApp 08113855472; healing119.id | Pertolongan pertama psikologis, bukan terapi jangka panjang | Perlu dicek | Kemenkes, FAQ Healing119.id |
| Puskesmas terdekat | Datang langsung | Kesehatan remaja dan reproduksi, kesehatan jiwa, rujukan | Jam layanan setempat | — |
| Darurat | 112 | Keadaan darurat yang mengancam keselamatan | 24 jam; ketersediaan di daerah perlu dicek | Perlu diverifikasi |

`reviewedAt` untuk semua entri: `2026-12-10`. Raisa dapat menambah layanan lokal (misalnya UPTD PPA Jawa Barat atau layanan kampus) setelah nomornya diverifikasi. Untuk korban laki-laki dewasa, tampilkan Healing119, Puskesmas, dan 112, karena cakupan SAPA 129 adalah perempuan dan anak.

### 14. Rujukan per butir [KEPUTUSAN]
Field `sources[]` berisi nomor rujukan dari Bagian 15 dokumen konsep. Untuk Stasiun 1, rujukan bersifat tematik dan dapat ditambah setelah telaah ahli.

| Butir | `sources` |
|---|---|
| S1-R1 | [5, 6] |
| S1-R2 (kedua varian) | [1] |
| S1-R3 | [7, 1] |
| A1.1, A1.2 | [1, 3, 4] |
| A2.1, A2.2 | [7] |
| A3.1, A3.2 | [] → tandai `needsSource: true` |
| A4.1, A4.2 | [] → `needsSource: true` |
| A5.1, A5.2 | [1] |
| A6.1, A6.2 | [8, 9] |

Butir dengan `needsSource: true` tetap boleh tampil di prototipe. Pemeriksa soal cukup memberi **peringatan**, bukan gagal.

### 15. Isi Pustaka [KEPUTUSAN]
- **Kartu materi Stasiun 1 di Pustaka:** pakai materi pembuka Stasiun 1 dan ketiga kartu Halte Jeda (butir 3). Tidak perlu teks baru untuk prototipe.
- **Rujukan ayat:** prototipe hanya menampilkan nama surah, nomor ayat, dan temanya, misalnya “QS. Al-Hujurat 49:6 — tabayyun (memeriksa informasi)”. **Terjemahan tidak ditampilkan** sampai penasihat nilai Islami memilih terjemahan resmi yang dipakai. Tambahkan field `translation: null` dan `translationSource: null`.

### 16. Teks UI tetap [DRAF]
Simpan di `src/content/ui-text.json`.

| Kunci | Teks |
|---|---|
| `start.notice` | “MARAI adalah permainan edukasi. Hasilnya bukan pemeriksaan kesiapan menikah dan tidak menentukan siapa pun layak atau tidak.” |
| `start.begin` / `start.continue` | “Mulai perjalanan” / “Lanjutkan perjalanan” |
| `cekAwal.intro` | “Sebelum berangkat, jawab 6 kasus singkat. Tidak ada jawaban yang dinilai sekarang; hasilnya kamu lihat di akhir perjalanan untuk melihat apa yang sudah kamu pelajari.” |
| `newJourney.confirm` | “Mulai perjalanan baru? Kemajuan, tiket, dan catatanmu saat ini akan dihapus dari perangkat ini.” Tombol: “Ya, mulai baru” · “Batal” |
| `star.label` | “Bintang pemahaman” |
| `ticket.s1` | “Tiket Kenal Diri” |
| `ticket.earned` | “Kamu mendapat Tiket Kenal Diri. Perjalanan berlanjut ke Bandung!” |
| `summary.title` | “Ringkasan Stasiun Garut” |
| `summary.points` | “Catatan pemahaman awal: {poin} dari {maks}” |
| `summary.reread` | “Layak dibaca ulang: {daftarRintangan}” |
| `summary.allClear` | “Semua rintangan tepat sejak percobaan pertama.” |
| `summary.note` | “Catatan ini membantumu memilih materi untuk dibaca ulang, bukan nilai dirimu.” |
| `halte.message` | “Berhenti sejenak bukan akhir perjalanan. Mari baca lagi, lalu coba lagi.” |
| `halte.retry` / `halte.skip` | “Coba lagi” / “Lewati” |
| `topic.warning.continue` / `topic.warning.light` | “Lanjutkan kasus” / “Pilih versi ringan” |
| `answer.tried` | “Sudah dicoba” |
| `help.button` | “Bantuan” |

---

## D. Keputusan yang masih terbuka [KONFIRMASI RAISA]
| No | Keputusan | Nilai sementara di prototipe |
|---|---|---|
| 17 | Nama kedua karakter | Nala (perempuan) dan Raka (laki-laki), lewat token `{namaP}`/`{namaL}` |
| 18 | Acuan bangunan Stasiun Garut (baru atau lama) dan sisi Stasiun Bandung | Bangunan utama Stasiun Garut yang baru; prototipe memakai ilustrasi sederhana |
| 19 | Edisi buku Hurlock | Tidak memengaruhi prototipe |
| 20 | Tempat ikonik dan teks catatan per jalur | Pakai draf di Bagian 6 dokumen konsep |

Semua nilai sementara disimpan di file konten, sehingga bisa diganti tanpa mengubah kode.
