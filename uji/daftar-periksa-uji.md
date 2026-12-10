# Daftar periksa uji prototipe MARAI (Stasiun 1)

Prototipe: **https://justicia10.github.io/MARAI/**

Daftar ini untuk Raisa dan penguji. Bagian A–D memeriksa apakah aplikasi bisa dipakai semua orang, termasuk pengguna pembaca layar. Bagian E memeriksa isi bersama pengguna sasaran. Bagian F berisi butir yang masih draf dan perlu keputusan Raisa.

Yang sudah diperiksa otomatis di setiap perubahan, jadi tidak perlu diulang manual:
- label, peran, dan struktur halaman di 18 keadaan layar (axe-core, WCAG 2.2 A/AA);
- kontras warna palet (semua teks ≥ 4,5:1);
- aturan mekanisme 1–11.

Yang **tidak** bisa diperiksa otomatis ada di bawah ini.

---

## Persiapan

- **Mulai dari awal:** di layar Mulai, pilih **Mulai perjalanan baru**, lalu **Ya, mulai baru**. Kemajuan hanya tersimpan di perangkat dan browser yang dipakai.
- **Perangkat yang disarankan** (minimal dua yang pertama):
  - [ ] Ponsel Android, Chrome, dengan **TalkBack**
  - [ ] Laptop Windows, Chrome atau Firefox, dengan **NVDA** (gratis, nvaccess.org)
  - [ ] iPhone, Safari, dengan **VoiceOver** (bila ada)
  - [ ] Ponsel murah atau lama dengan layar kecil (sekitar 360 px)
- **Jangan menulis data pribadi** di catatan temuan: nama asli, kondisi kesehatan, pengalaman pribadi, atau identitas pasangan. Cukup tulis layar, langkah, dan apa yang terjadi.

---

## A. Pembaca layar (TalkBack / NVDA / VoiceOver)

Untuk setiap layar, centang bila sesuai dengan yang diharapkan.

| Layar | Yang diharapkan | Hasil |
|---|---|---|
| Semua layar | Saat halaman berganti, judul halaman dibacakan lebih dulu. | [ ] |
| Semua layar | Tautan **Langsung ke isi** terdengar pertama kali saat menekan Tab. | [ ] |
| Mulai | Pemberitahuan edukasi terbaca sebelum tombol. | [ ] |
| Mulai → Mulai perjalanan baru | Dialog dibacakan beserta judul dan isinya; fokus tidak keluar dari dialog; tombol **Batal** menutupnya. | [ ] |
| Cek Awal | “Kasus 1 dari 6” terbaca; setiap pilihan terbaca lengkap dengan hurufnya (mis. “A. …”); kelompok “Apa yang sebaiknya dilakukan?” dan “Alasan yang paling tepat” terbaca sebagai dua kelompok terpisah. | [ ] |
| Cek Awal | Menekan **Simpan jawaban** tanpa memilih memunculkan pesan “Pilih satu tindakan dan satu alasan dulu.” yang langsung dibacakan. | [ ] |
| Peta | Stasiun terbaca berurutan dari START ke Stasiun Harapan; status “Terkunci”, “Kamu di sini”, dan “Tiket didapat” terbaca sebagai teks. | [ ] |
| Pembuka stasiun | Dialog terbaca dengan nama pembicara; materi yang muncul setelah **Lanjut** dibacakan. | [ ] |
| Rintangan | Langkah (“Langkah 1 dari 2: pilih tindakan”) terbaca. Setelah mengirim, hasil “Tepat” atau “Belum tepat” beserta umpan baliknya dibacakan tanpa perlu mencari. | [ ] |
| Rintangan | Pilihan yang sudah dicoba terbaca sebagai tidak aktif dan berlabel “Sudah dicoba”. | [ ] |
| Halte Jeda | Judul “Halte Jeda”, isi kartu, serta tombol **Coba lagi** dan **Lewati** terbaca. | [ ] |
| Pemberitahuan topik (S1-R2) | Teks pemberitahuan terbaca sebelum kasus; kedua tombol jelas maksudnya. | [ ] |
| Pembahasan | “Umpan balik semua pilihan” dapat dibuka dan ditutup, dan statusnya (terbuka/tertutup) dibacakan. | [ ] |
| Ringkasan | “3 dari 3 bintang pemahaman” terbaca sebagai teks; bintang gambar tidak dibacakan berulang. | [ ] |
| Peristiwa cerita | “Panel 1 dari 3” berubah dan dibacakan saat menekan **Panel berikutnya**. | [ ] |
| Bantuan | Setiap tombol telepon dan WhatsApp terbaca bersama nomornya. | [ ] |

## B. Papan ketik (laptop, tanpa mouse)

- [ ] Semua tombol, tautan, dan pilihan dapat dicapai dengan Tab dan Shift+Tab.
- [ ] Pilihan jawaban dapat dipindah dengan tombol panah dan dipilih dengan Spasi.
- [ ] Enter pada **Kirim jawaban** atau **Simpan jawaban** mengirim jawaban.
- [ ] Cincin fokus selalu terlihat jelas.
- [ ] Escape menutup dialog “Mulai perjalanan baru” tanpa menghapus kemajuan.
- [ ] Tidak ada titik buntu: fokus tidak pernah hilang atau terjebak.

## C. Perangkat nyata dan tampilan

- [ ] Di ponsel, semua teks terbaca tanpa menggeser layar ke samping.
- [ ] Semua tombol mudah disentuh dengan jempol, tanpa salah tekan.
- [ ] Perbesaran browser 200% (laptop) tidak membuat teks terpotong atau saling menumpuk.
- [ ] Ukuran huruf besar di pengaturan ponsel tetap terbaca dan tidak terpotong.
- [ ] Layar miring (landscape) tetap bisa dipakai.
- [ ] Dengan “Kurangi gerakan” atau “Hapus animasi” aktif, tidak ada gerakan yang mengganggu.
- [ ] Menutup browser lalu membukanya lagi: **Lanjutkan perjalanan** kembali ke posisi terakhir.
- [ ] Di mode penyamaran/privat, aplikasi tetap bisa dimainkan. Kemajuan boleh hilang saat ditutup, dan aplikasi menampilkan pemberitahuan bila kemajuan tidak dapat disimpan.
- [ ] Di jaringan lambat, aplikasi terbuka dalam waktu wajar.

## D. Alur lengkap

- [ ] Dari Mulai sampai tiket Stasiun Garut tanpa hambatan.
- [ ] Dua jawaban keliru berturut-turut memunculkan Halte Jeda; **Coba lagi** dan **Lewati** kembali ke langkah yang sama.
- [ ] **Lanjutkan perjalanan ke Bandung** memunculkan tiga panel gangguan kereta; **Lewati adegan** langsung ke peta.
- [ ] **Ulangi stasiun sebagai latihan** tidak mengubah tiket, bintang, atau catatan poin.
- [ ] Bantuan dan Pustaka dapat dibuka kapan saja.

## E. Uji dengan pengguna sasaran (17–30 tahun)

Mengikuti Bagian 11D dokumen konsep. Peserta di bawah 18 tahun didampingi guru BK, konselor, atau fasilitator.

- [ ] Catat lama bermain dari Mulai sampai tiket Garut (perkiraan dokumen: 65–90 menit untuk perjalanan penuh).
- [ ] Tanyakan kasus atau pilihan mana yang membingungkan, dan kata mana yang sulit dipahami.
- [ ] Tanyakan apakah ada bagian yang terasa menghakimi, menakutkan, atau tidak nyaman, terutama S1-R2 dan pemberitahuan topiknya.
- [ ] Catat apakah peserta memilih versi ringan, dan mengapa (tanpa mencatat identitas).
- [ ] Tanyakan apakah Halte Jeda terasa membantu atau terasa seperti hukuman.
- [ ] Amati apakah peserta cenderung memilih opsi terpanjang.

---

## F. Butir draf yang perlu ditinjau Raisa

Semua butir berikut ada di `src/content/`. Setelah diubah, jalankan `npm run check:soal`.

| # | Butir | File | Status sekarang |
|---|---|---|---|
| 1 | Teks tiga panel gangguan kereta | `story-events.json` | Draf, disusun dari storyboard Bagian 8 karena dokumen belum memuat teks panel. Setelah disetujui, ubah `"draft": true` menjadi `false`. |
| 2 | Nama karakter Nala dan Raka | `characters.json` | Sementara. |
| 3 | Pertanyaan pemandu kartu Halte Jeda S1-R1 dan S1-R2 | `stations/s1.json` → `halteCard.prompt` | Mungkin terlalu dekat ke kunci. S1-R1: “langkah mana yang menggabungkan mengenal diri dan berdiskusi?”; S1-R2: “pilihan mana yang menjaga semua batasmu?” |
| 4 | Umpan balik kunci diawali “Tepat.” | `stations/s1.json` → `feedback` | Layar sudah menampilkan label “Tepat”, sehingga kata itu terbaca dua kali. Hapus awalan bila disetujui. |
| 5 | Kontak bantuan (SAPA 129, Healing119, 112) | `help-contacts.json` | Nomor dan jam layanan belum diverifikasi; kosongkan `needsVerification` setelah dicek. |
| 6 | Telaah ahli semua butir soal | `stations/s1.json`, `evaluation/set-a.json` | `reviewedAt: null` pada semua butir. |
| 7 | Rujukan Cek Awal A3 dan A4 | `evaluation/set-a.json` | `needsSource: true`. |
| 8 | Terjemahan ayat di Pustaka | `library.json` | Belum ditampilkan; menunggu penasihat nilai Islami memilih terjemahan resmi. |
| 9 | Tempat ikonik dan acuan bangunan stasiun | `places.json` | `provisional: true`. |
| 10 | Teks UI | `ui-text.json` | Sebagian berasal dari spesifikasi butir 16; sisanya draf dari pengembangan. |
| 11 | Dialog pembuka, tujuan belajar, dan latar Stasiun 2–4 | `stations/s2.json`, `s3.json`, `s4.json` | Draf; dokumen hanya memuat materi pembuka. |
| 12 | Kartu Halte Jeda S2-R1 s.d. S4-R4 dan umpan balik jawaban benar | `stations/s2–s4.json` | Draf (40–70 kata, lolos `check:soal`); periksa juga kedekatan pertanyaan pemandu ke kunci. |
| 13 | Versi kasus ringan S3-R2 | `stations/s3.json` → `lightVariant` | Draf baru; opsi dan alasan sama dengan kasus utama, hanya kasus dan pembahasan yang diringankan. Ditandai `needsExpertReview: true` sampai ditelaah psikolog/ahli perlindungan. |
| 14 | Solusi S3-R2 | `stations/s3.json` | Rincian SAPA 129 dari Bagian 7 diganti rujukan ke halaman Bantuan agar kontak hanya ada di `help-contacts.json`. |
| 15 | Teks tiga panel gempa ringan | `story-events.json` | Draf dari storyboard Bagian 8. |
| 16 | Umpan balik per alasan dan kalimat kunci Set B | `evaluation/set-b.json` | Draf, disusun dari baris “Kunci” Bagian 11 (setara tabel Set A di spesifikasi butir 5). |
| 17 | Rujukan S3-R3 dan B3–B4 | `stations/s3.json`, `evaluation/set-b.json` | `needsSource: true`. |
| 19 | Umpan balik aktivitas pendukung S2-R2, S3-R1, S3-R3, S4-R1 | `stations/s2–s4.json` → `activity` | Draf; kunci dari Bagian 7, kalimat umpan balik disusun pengembang. Pilihan “Kasus perceraian viral!” di S4-R1 adalah pengecoh tambahan. |
| 20 | Pemberitahuan privasi | `ui-text.json` → `privacy.*` | Draf; menjelaskan perilaku aplikasi saat ini. Perlu ditinjau (termasuk aspek hukum untuk pengguna di bawah 18 tahun) sebelum rilis. |
| 18 | Jumlah kasus Cek Akhir | `config.json` → `cekAkhirItems` | 12 kasus sesuai Bagian 11, sedangkan Cek Awal prototipe 6 kasus. Layar hasil menyebut perbedaan ini; bisa diubah lewat config. |

### Ditunda dengan sengaja

- **Pengaturan “matikan efek guncangan”.** Adegan gempa ringan (pembuka Stasiun 2) sekarang tersedia sebagai tiga panel statis tanpa animasi guncangan, kilatan, atau suara, sehingga belum ada efek yang perlu dimatikan. Pengaturannya dibuat bila animasi ditambahkan.
- **Narasi audio pesan penutup, urutan set acak untuk penelitian, laporan fasilitator.** Belum dibangun.
- **Aktivitas pendukung tanpa kunci di dokumen** (kartu jurnal S1-R1, dialog dua giliran S3-R2, pembagian tugas S3-R3) masih tampil sebagai teks.

## G. PWA (uji di perangkat nyata)

- [ ] Buka situs di Chrome Android, pilih “Tambahkan ke layar utama”; ikon dan nama MARAI tampil.
- [ ] Setelah kunjungan pertama, aktifkan mode pesawat: aplikasi tetap terbuka, termasuk Pustaka dan Bantuan.
- [ ] Setelah rilis baru, buka aplikasi dua kali: versi baru dipakai.

---

## Cara melaporkan temuan

Buka https://github.com/Justicia10/MARAI/issues/new/choose dan pilih formulir yang sesuai:

- **Temuan uji:** satu masalah per laporan (bagian A–D).
- **Ringkasan sesi uji pengguna:** satu laporan per sesi (bagian E), tanpa identitas peserta.
- **Keputusan konten (Raisa):** satu keputusan per laporan (bagian F).

Membuat laporan memerlukan akun GitHub. Penguji yang tidak punya akun dapat mengirim catatan ke Raisa dengan isi yang sama: perangkat dan browser, layar, langkah, yang terjadi, dan yang diharapkan.

**Issue di repositori ini dapat dibaca publik.** Jangan menulis data pribadi peserta.
