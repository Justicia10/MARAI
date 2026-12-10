# Pertanyaan untuk Raisa

Prototipe MARAI sudah bisa dimainkan dari Cek Awal sampai Stasiun Harapan: https://justicia10.github.io/MARAI/

Beberapa hal di bawah ini belum diatur oleh dokumen konsep (`docs/konsep-marai-v1.2.md`) atau spesifikasi (`docs/spesifikasi-prototipe-s1.md`). Sementara itu, tim pengembang memakai nilai sementara. Mohon dijawab di kolom **Jawaban**. Bila setuju dengan nilai sementara, cukup tulis "setuju".

Urutannya dari yang paling menghambat. Bagian A dan B paling penting.

Catatan: pengembang tidak mengubah isi medis, psikologis, hukum, atau nilai agama atas inisiatif sendiri. Butir seperti itu ditandai untuk ditelaah ahli (Bagian E).

---

## A. Keputusan konsep (dari Bagian 0 dokumen konsep)

**A1. Nilai Islami sebagai identitas inti.** Apakah nilai Islami tetap menjadi identitas inti, dan apakah sasaran distribusi utamanya pengguna Muslim? (Bagian 1)
Nilai sementara: ya, seperti di dokumen.
Jawaban:

**A2. Fungsi poin.** Apakah poin tetap berfungsi sebagai Catatan Pemahaman Awal (untuk rekomendasi materi), bukan skor untuk bersaing? (Bagian 8)
Nilai sementara: ya, tanpa papan peringkat.
Jawaban:

**A3. Kereta mogok dan gempa.** Apakah kedua adegan ini tetap menjadi peristiwa cerita tetap yang tidak terkait jawaban? (Bagian 8)
Nilai sementara: ya. Kereta mogok muncul setelah tiket Stasiun 1, gempa ringan di pembuka Stasiun 2.
Jawaban:

**A4. Stasiun Harapan.** Apakah Stasiun Harapan tetap stasiun fiktif setelah Sukabumi, bukan Stasiun Sukabumi sendiri? (Bagian 6)
Nilai sementara: fiktif, di puncak peta.
Jawaban:

**A5. Edisi buku Hurlock** yang dipakai untuk rujukan 12. Edisi ini tidak memengaruhi isi game.
Jawaban:

---

## B. Identitas dan visual

**B1. Nama kedua karakter.**
Nilai sementara: **Nala** (perempuan) dan **Raka** (laki-laki).
Jawaban: perempuan ______ · laki-laki ______

**B2. Acuan bangunan Stasiun Garut.** Pilih bangunan baru (sisi barat, sejak reaktivasi 2022) atau bangunan lama (sisi timur, cagar budaya).
Nilai sementara: bangunan baru.
Jawaban:

**B3. Sisi bangunan Stasiun Bandung** yang dijadikan acuan, karena stasiun ini punya dua pintu masuk.
Jawaban:

**B4. Tempat ikonik dan catatan kecil per jalur.** Apakah pilihan berikut disetujui? Teks catatannya sesuai Bagian 6.

| Jalur | Tempat sementara | Alternatif |
|---|---|---|
| Garut | Gunung Papandayan | Situ Cangkuang |
| Bandung | Gedung Sate | Gedung Merdeka |
| Cianjur | Curug Citambur | Situs Gunung Padang; kebun teh |
| Sukabumi | Geopark Ciletuh-Palabuhanratu | Jembatan gantung Situ Gunung |

Jawaban:

**B5. Nama lencana dan nama tampilan stasiun akhir.**
Nilai sementara: "Lencana Pelajar MARAI" dan "Stasiun Harapan — Premarital Readiness".
Jawaban:

**B6. Ilustrator.** Siapa yang membuat ilustrasi akhir, dan kapan? Brief tersedia di `aset/brief-ilustrasi-sprint4.md`. Saat ini Stasiun 2–4 belum punya gambar, dan gambar Stasiun 1 masih sementara.
Jawaban:

---

## C. Isi evaluasi

**C1. Jumlah kasus Cek Akhir.** Cek Awal di prototipe memakai 6 kasus (satu per ranah, sesuai spesifikasi butir 1). Cek Akhir sekarang memakai 12 kasus sesuai Bagian 11. Akibatnya, perbandingan hasilnya tidak setara (mis. "Cek Awal 4 dari 6, Cek Akhir 10 dari 12").
Pilihan:
- (a) Tetap begini.
- (b) Cek Akhir juga 6 kasus: B1.1, B2.1, B3.1, B4.1, B5.1, B6.1.
- (c) Cek Awal dan Cek Akhir sama-sama 12 kasus.

Nilai sementara: (a).
Jawaban:

**C2. Ambang pemeriksa soal: penumpukan posisi kunci.** Dokumen hanya meminta kunci "tidak menumpuk", tanpa angka. Pemeriksa memakai batas: satu huruf memegang paling banyak 50% kunci dalam satu set. Apakah batas ini disetujui?
Jawaban:

---

## D. Teks draf yang perlu disetujui

Teks berikut tidak ada di dokumen, jadi ditulis oleh pengembang. Semua bisa diubah di `src/content/` tanpa mengubah kode. Mohon tandai: **setuju** / **ubah (tulis perubahan)**.

| No | Teks | Lokasi file |
|---|---|---|
| D1 | Dialog pembuka, latar, dan tujuan belajar Stasiun 2, 3, 4 | `stations/s2.json`, `s3.json`, `s4.json` |
| D2 | Kartu Halte Jeda untuk 10 rintangan Stasiun 2–4 | `stations/s2–s4.json` → `halteCard` |
| D3 | Kalimat umpan balik untuk jawaban benar, Stasiun 2–4 | `stations/s2–s4.json` → `feedback` opsi kunci |
| D4 | Teks tiga panel adegan kereta mogok | `story-events.json` |
| D5 | Teks tiga panel adegan gempa ringan | `story-events.json` |
| D6 | Umpan balik per alasan dan kalimat kunci Set B (B1.1–B6.2) | `evaluation/set-b.json` |
| D7 | Umpan balik aktivitas pendukung S2-R2, S3-R1, S3-R3, S4-R1 | `stations/*.json` → `activity` |
| D8 | Teks halaman Privasi | `ui-text.json` → `privacy.*` |
| D9 | Teks UI lain (tombol, judul, pesan) | `ui-text.json` |

Pertanyaan khusus:

**D10. Pertanyaan pemandu kartu Halte Jeda terlalu dekat ke kunci?** Contoh S1-R2: "pilihan mana yang menjaga semua batasmu?" Kartu tidak boleh membocorkan kunci (spesifikasi butir 3). Apakah perlu dibuat lebih umum?
Jawaban:

**D11. Awalan "Tepat."** Umpan balik jawaban benar diawali "Tepat.", padahal layar sudah menampilkan label "Tepat", sehingga kata itu terbaca dua kali. Apakah awalannya boleh dihapus?
Jawaban:

**D12. Pengecoh tambahan di aktivitas S4-R1.** Dokumen meminta pemain menyorot dua masalah: generalisasi "semua" dan komentar yang menyalahkan korban. Pengembang menambah satu pilihan yang bukan masalah, yaitu judul "Kasus perceraian viral!". Apakah disetujui?
Jawaban:

**D13. Solusi S3-R2.** Rincian nomor SAPA 129 di Bagian 7 diganti dengan rujukan ke halaman Bantuan, agar semua kontak ada di satu tempat dan mudah diperbarui. Apakah disetujui?
Jawaban:

**D14. Versi kasus ringan S3-R2.** Teks ini baru dan menyangkut isi psikologis, sehingga perlu ditelaah ahli (lihat E1). Opsi dan alasannya sama dengan kasus utama. Yang diubah hanya kasusnya: "menertawakan cita-cita dan meminta laporan setiap kali pergi bersama teman", menggantikan "memeriksa ponsel dan kekerasan psikologis masa lalu". Apakah arah ini disetujui?
Jawaban:

---

## E. Telaah ahli dan rujukan

**E1. Siapa penelaah isi?** Semua butir soal masih berstatus belum ditelaah (`reviewedAt: null`). Bagian 11D menyebut lima bidang. Mohon isi nama atau lembaga untuk tiap bidang:
- Tenaga kesehatan reproduksi:
- Psikolog:
- Ahli pendidikan:
- Ahli kesetaraan/perlindungan:
- Penasihat nilai Islami:

**E2. Rujukan yang belum ada.** Butir ekonomi dan rumah tangga belum punya rujukan: S3-R3, A3.1, A3.2, A4.1, A4.2, B3.1, B3.2, B4.1, B4.2. Rujukan apa yang dipakai?
Jawaban:

**E3. Terjemahan ayat di Pustaka.** Terjemahan siapa yang dipakai (mis. terjemahan Kemenag)? Apakah daftar ayatnya sudah tepat?
Ayat sekarang: QS. Ar-Rum 30:21, An-Nisa 4:19, Asy-Syura 42:38, Al-Hujurat 49:6.
Jawaban:

**E4. Kontak bantuan.** Siapa yang memverifikasi nomor dan jam layanan SAPA 129, Healing119, dan 112? Perlukah layanan lokal ditambahkan (mis. UPTD PPA Jawa Barat atau layanan kampus)?
Jawaban:

---

## F. Arah pengembangan berikutnya

**F1. Aktivitas pendukung yang belum punya kunci di dokumen.** Ketiga aktivitas berikut perlu isi atau aturan dari Raisa:
- S1-R1, kartu jurnal: apakah pemain hanya memilih kartu, atau juga menulis? Bila menulis, tulisan tidak akan disimpan.
- S3-R2, dialog dua giliran: kebutuhan dan batas apa yang dipakai, dan kesepakatan mana yang dianggap memberi ruang pada keduanya?
- S3-R3, pembagian tugas: jadwal kedua karakter dan pilihan pembagiannya.

Jawaban:

**F2. Narasi suara** untuk pesan penutup: perlu atau tidak? Bila perlu, siapa pengisi suaranya?
Jawaban:

**F3. Penggunaan di sekolah atau kelas.** Apakah perlu laporan fasilitator (rata-rata anonim)? Fitur ini butuh server dan kebijakan data, sedangkan prototipe sekarang sama sekali tidak mengirim data.
Jawaban:

**F4. Penelitian.** Apakah MARAI akan dipakai untuk penelitian? Bila ya, perlu urutan Set A/B yang diacak per pemain dan persetujuan etik.
Jawaban:

**F5. Aplikasi Android (Play Store).** Apakah prototipe akan diterbitkan sebagai aplikasi? Bila ya, siapa pemilik akun Play Console? Penerbitan juga butuh kebijakan privasi final dan rating konten.
Jawaban:

---

## G. Akses dan publikasi

**G1. Repositori GitHub masih publik.** Dokumen konsep dan spesifikasi dapat dibaca siapa saja. Apakah repositori perlu dijadikan privat?
Catatan: GitHub Pages gratis untuk repositori privat hanya tersedia di paket berbayar.
Jawaban:

**G2. Situs prototipe** saat ini publik bagi yang punya tautan, tetapi tidak muncul di mesin pencari dan diberi label "Prototipe untuk ditinjau". Apakah situs ini boleh dibagikan ke penguji (pengguna 17–30 tahun)? Bila penguji berusia di bawah 18 tahun, perlu persetujuan sekolah atau orang tua (Bagian 3).
Jawaban:

**G3. Penguji.** Siapa yang menguji di perangkat nyata dan dengan pembaca layar? Daftar periksanya ada di `uji/daftar-periksa-uji.md`.
Jawaban:

---

Setelah dijawab, kirim kembali dokumen ini ke pengembang. Untuk satu keputusan saja, bisa juga lewat GitHub Issues → "Keputusan konten".
