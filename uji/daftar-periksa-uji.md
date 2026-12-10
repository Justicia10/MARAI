# Daftar periksa uji prototipe MARAI (perjalanan penuh)

Prototipe: **https://justicia10.github.io/MARAI/**

Daftar ini untuk Raisa dan penguji. Bagian A–D memeriksa apakah aplikasi bisa dipakai semua orang, termasuk pengguna pembaca layar. Bagian E memeriksa isi bersama pengguna sasaran. Bagian F merujuk ke daftar keputusan konten. Bagian H memeriksa fitur kenyamanan dan berbagi perangkat, bagian I aplikasi Android, dan bagian J laporan fasilitator.

Yang sudah diperiksa otomatis di setiap perubahan, jadi tidak perlu diulang manual:
- label, peran, dan struktur halaman di 27 keadaan layar (axe-core, WCAG 2.2 A/AA);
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
| Cek Awal | “Kasus 1 dari 12” terbaca; setiap pilihan terbaca lengkap dengan hurufnya (mis. “A. …”); kelompok “Apa yang sebaiknya dilakukan?” dan “Alasan yang paling tepat” terbaca sebagai dua kelompok terpisah. | [ ] |
| Cek Awal | Menekan **Simpan jawaban** tanpa memilih memunculkan pesan “Pilih satu tindakan dan satu alasan dulu.” yang langsung dibacakan. | [ ] |
| Peta | Stasiun terbaca berurutan dari START ke Stasiun Harapan; status “Terkunci”, “Kamu di sini”, dan “Tiket didapat” terbaca sebagai teks; “Tiket terkumpul” dan “Rintangan selesai: x dari y” terbaca. | [ ] |
| Stasiun Harapan | Daftar “Kenangan perjalanan” terbaca dengan empat nama tiket. | [ ] |
| Pembuka stasiun | Dialog terbaca dengan nama pembicara; materi yang muncul setelah **Lanjut** dibacakan. | [ ] |
| Rintangan | Langkah (“Langkah 1 dari 2: pilih tindakan”) terbaca. Setelah mengirim, hasil “Tepat” atau “Belum tepat” beserta umpan baliknya dibacakan tanpa perlu mencari. | [ ] |
| Rintangan | Pilihan yang sudah dicoba terbaca sebagai tidak aktif dan berlabel “Sudah dicoba”. | [ ] |
| Halte Jeda | Judul “Halte Jeda”, isi kartu, serta tombol **Coba lagi** dan **Lewati** terbaca. | [ ] |
| Pemberitahuan topik (S1-R2) | Teks pemberitahuan terbaca sebelum kasus; kedua tombol jelas maksudnya. | [ ] |
| Pembahasan | “Umpan balik semua pilihan” dapat dibuka dan ditutup, dan statusnya (terbuka/tertutup) dibacakan. | [ ] |
| Ringkasan | “3 dari 3 bintang pemahaman” terbaca sebagai teks; bintang gambar tidak dibacakan berulang. | [ ] |
| Peristiwa cerita | “Panel 1 dari 3” berubah dan dibacakan saat menekan **Panel berikutnya**. | [ ] |
| Bantuan | Setiap tombol telepon dan WhatsApp terbaca bersama nomornya. | [ ] |
| Stasiun Harapan | Tiga bagian pesan penutup terbaca berurutan; tombol **Mulai Cek Akhir** jelas. | [ ] |
| Hasil | Hasil per ranah terbaca sebagai teks (“Cek Awal 2 dari 2 · Cek Akhir 1 dari 2”), dengan keterangan “Sudah tepat” atau “Materi yang dapat dipelajari kembali”, bukan hanya warna. | [ ] |
| Hasil → Unduh ringkasan | Setelah menekan tombol, pesan “Ringkasan sudah dibuat…” dibacakan. | [ ] |
| Pembahasan → Diskusi bergiliran | Setiap langkah yang berganti dibacakan tanpa perlu mencari. | [ ] |
| Pengaturan | Pilihan gerak dan pilihan narasi terbaca sebagai dua kelompok; status “Animasi sedang menyala/mati” dibacakan setelah memilih. | [ ] |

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
- [ ] Dengan “Kurangi gerakan” atau “Hapus animasi” aktif di perangkat, tidak ada gerakan: panel gempa diam dan Halte Jeda tampil sebagai satu panel.
- [ ] Tanpa pengaturan perangkat itu, panel pertama gempa bergoyang ringan dua kali (tanpa kilatan) dan kereta di Halte Jeda masuk lalu melambat.
- [ ] Menutup browser lalu membukanya lagi: **Lanjutkan perjalanan** kembali ke posisi terakhir.
- [ ] Di mode penyamaran/privat, aplikasi tetap bisa dimainkan. Kemajuan boleh hilang saat ditutup, dan aplikasi menampilkan pemberitahuan bila kemajuan tidak dapat disimpan.
- [ ] Di jaringan lambat, aplikasi terbuka dalam waktu wajar.

## D. Alur lengkap

- [ ] Dari Mulai sampai tiket Stasiun Garut tanpa hambatan.
- [ ] Dua jawaban keliru berturut-turut memunculkan Halte Jeda; **Coba lagi** dan **Lewati** kembali ke langkah yang sama.
- [ ] **Lanjutkan perjalanan ke Bandung** memunculkan tiga panel gangguan kereta; **Lewati adegan** langsung ke peta.
- [ ] **Ulangi stasiun sebagai latihan** tidak mengubah tiket, bintang, atau catatan poin.
- [ ] Gempa ringan muncul saat masuk Stasiun Bandung; **Lewati adegan** langsung ke pembuka stasiun.
- [ ] Stasiun 2–4 dapat dimainkan sampai empat tiket; Stasiun Harapan baru terbuka setelahnya.
- [ ] Stasiun Harapan → pesan penutup → Cek Akhir (12 kasus) → Hasil → lencana.
- [ ] Hasil menampilkan pembahasan Cek Awal dan Cek Akhir; pilihan refleksi hilang setelah halaman ditutup.
- [ ] Bantuan, Pustaka, Pengaturan, dan Privasi dapat dibuka kapan saja.

## E. Uji dengan pengguna sasaran (17–30 tahun)

Mengikuti Bagian 11D dokumen konsep. Peserta di bawah 18 tahun didampingi guru BK, konselor, atau fasilitator.

- [ ] Catat lama bermain dari Mulai sampai tiket Garut, dan bila memungkinkan sampai Hasil (perkiraan dokumen: 65–90 menit untuk perjalanan penuh).
- [ ] Tanyakan kasus atau pilihan mana yang membingungkan, dan kata mana yang sulit dipahami.
- [ ] Tanyakan apakah ada bagian yang terasa menghakimi, menakutkan, atau tidak nyaman, terutama S1-R2, S3-R2, pemberitahuan topiknya, dan adegan gempa.
- [ ] Catat apakah peserta memilih versi ringan, dan mengapa (tanpa mencatat identitas).
- [ ] Tanyakan apakah Halte Jeda terasa membantu atau terasa seperti hukuman.
- [ ] Amati apakah peserta cenderung memilih opsi terpanjang.

---

## F. Keputusan konten

Keputusan konten yang sudah diambil (sumber, kontak bantuan, terjemahan ayat, ilustrasi, aktivitas, dan lainnya) beserta hal yang masih terbuka dicatat di [`pertanyaan-untuk-raisa.md`](pertanyaan-untuk-raisa.md). Semua isi ada di `src/content/`; setelah diubah, jalankan `npm run check:soal`.

Yang masih menunggu orang lain, bukan pengembang:
- [ ] Telaah ahli semua butir soal (`reviewedAt: null`), termasuk versi ringan S3-R2 (`needsExpertReview: true`).
- [ ] Kontak bantuan diperiksa ulang menjelang rilis (`help-contacts.json`).
- [ ] Pemberitahuan privasi ditinjau, termasuk aspek hukum untuk pengguna di bawah 18 tahun.

### Ditunda dengan sengaja

- **Rekaman suara manusia.** Narasi memakai suara bawaan perangkat (teks-ke-ucapan). Rekaman pengisi suara dapat menggantikannya kelak.
- **Rilis Play Store.** APK debug sudah dibangun otomatis; rilis toko butuh akun, kunci penandatanganan, dan formulir toko (lihat `android/PANDUAN.md`).
- **Video peristiwa cerita.** Opsional (Bagian 12); storyboard statis sudah tersedia.

## H. Fitur kenyamanan dan berbagi perangkat

- [ ] **Pengaturan → Matikan animasi**: guncangan gempa dan kereta melambat tidak lagi bergerak; isinya tetap sama.
- [ ] **Pengaturan → Nyalakan animasi** tetap menghormati pilihan pemain walau perangkat meminta gerak dikurangi.
- [ ] Pilihan di Pengaturan tetap berlaku setelah browser ditutup dan dibuka lagi, dan tidak mengubah kemajuan perjalanan.
- [ ] **Diskusi bergiliran** (di bawah pembahasan rintangan): dua orang bisa bergantian di satu ponsel; tidak ada kolom isian.
- [ ] **Unduh ringkasan (.txt)** di Hasil: file terbuka di ponsel dan laptop, memuat hasil per ranah, rintangan untuk dibaca ulang, dan kontak bantuan, tanpa pilihan refleksi.
- [ ] **Dengarkan** di Stasiun Harapan, peristiwa cerita, dan pembuka stasiun: suara bahasa Indonesia terdengar hanya setelah tombol ditekan; berhenti saat menekan **Hentikan suara**, berpindah panel, atau meninggalkan layar.
- [ ] Tidak ada suara yang diputar otomatis di layar mana pun.
- [ ] **Pengaturan → Narasi lebih lambat** terdengar lebih pelan; **Sembunyikan tombol Dengarkan** menghilangkan tombolnya.
- [ ] Dengan TalkBack/VoiceOver aktif, tombol Dengarkan tidak bertabrakan dengan pembaca layar (cukup salah satu yang bicara).
- [ ] Catat perangkat yang belum punya suara bahasa Indonesia (Pengaturan menampilkan pemberitahuan).
- [ ] Untuk penelitian: dengan `"researchSetOrder": "acak"` di `config.json`, sebagian perjalanan baru dimulai dengan Set B, dan Cek Akhir memakai set yang lain. Bawaannya `"tetap"`.

## I. Aplikasi Android (APK debug)

Unduh `marai-debug-apk` dari run **APK Android** terbaru di tab Actions (lihat `android/PANDUAN.md`).

- [ ] APK terpasang; ikon dan nama MARAI tampil di peluncur, dan layar pembuka berwarna pink.
- [ ] Seluruh alur berjalan tanpa internet (mode pesawat sejak awal).
- [ ] Kemajuan tetap ada setelah aplikasi ditutup paksa lalu dibuka lagi.
- [ ] Tombol kembali Android berpindah ke layar sebelumnya dan tidak menghapus kemajuan.
- [ ] Tautan Bantuan (telepon, WhatsApp, situs) membuka aplikasi yang sesuai.
- [ ] Tombol **Salin** di Hasil berfungsi. Tombol unduh memang tidak tampil di aplikasi.
- [ ] Pengaturan menjelaskan bila narasi suara tidak didukung.
- [ ] TalkBack membaca layar seperti di bagian A.
- [ ] Di Pengaturan Android → Aplikasi → MARAI → Izin, tidak ada izin yang diminta.

## J. Laporan fasilitator

- [ ] Di layar Hasil, kode baru tampil setelah memilih **Tampilkan kode**, dan bisa disalin.
- [ ] Di halaman **Untuk fasilitator**, empat kode menghasilkan pesan "tambahkan sekurang-kurangnya 1 kode lagi", tanpa angka per peserta.
- [ ] Lima kode atau lebih menghasilkan jumlah kasus per ranah dan daftar rintangan untuk didiskusikan.
- [ ] Kode yang salah ketik dihitung sebagai "tidak terbaca", dan isi baris itu tidak ditampilkan ulang.
- [ ] Setelah halaman ditutup dan dibuka lagi, kotak kode kosong (tidak ada yang tersimpan).
- [ ] Uji bersama fasilitator sungguhan: apakah laporannya membantu menentukan materi diskusi kelas?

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

Temuan pada bagian H dilaporkan sebagai **Temuan uji**.

Membuat laporan memerlukan akun GitHub. Penguji yang tidak punya akun dapat mengirim catatan ke Raisa dengan isi yang sama: perangkat dan browser, layar, langkah, yang terjadi, dan yang diharapkan.

**Issue di repositori ini dapat dibaca publik.** Jangan menulis data pribadi peserta.
