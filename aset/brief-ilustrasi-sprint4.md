# Brief ilustrasi MARAI — Sprint 4 (prototipe Stasiun 1)

**Untuk:** ilustrator dan Raisa (pemilik konsep)
**Prototipe yang sedang berjalan:** https://justicia10.github.io/MARAI/. Tampilannya masih memakai bentuk dasar; ilustrasi dari brief ini yang akan menggantikannya.
**Status (Desember 2026):** semua slot di `src/content/illustrations.json`, termasuk Stasiun 2–4, peristiwa gempa, dan Stasiun Harapan, sudah terisi ilustrasi SVG buatan `scripts/ilustrasi/gen.py`. Brief ini tetap menjadi acuan bila ilustrator ingin mengganti ilustrasi tersebut: simpan file baru dengan nama yang sama di `src/assets/ilustrasi/` dan perbarui `alt` bila isinya berubah. Animasi ringan (guncangan gempa, kereta melambat di Halte Jeda) dibuat dengan CSS di atas ilustrasi statis dan dapat dimatikan di halaman Pengaturan.
**Sumber:** `docs/konsep-marai-v1.2.md` Bagian 5, 6, 8, 10, dan 13, serta `docs/spesifikasi-prototipe-s1.md`. Bila brief ini berbeda dari dokumen, dokumen yang berlaku.

---

## 1. Tentang MARAI

MARAI (Main Bareng Raisa) adalah game edukasi kesiapan pranikah untuk usia 17–30 tahun, sebagian di bawah 18 tahun. Pemain naik kereta bersama dua karakter melewati Garut, Bandung, Cianjur, dan Sukabumi, sampai Stasiun Harapan. Di setiap stasiun mereka menghadapi kasus sehari-hari dan memilih tindakan serta alasannya.

Kesan yang ingin dibangun: **hangat, aman, tidak menghakimi, dan penuh harapan.** Kereta melambangkan proses belajar, bukan perlombaan untuk segera menikah. Nilai Islami tampil sebagai perilaku (amanah, musyawarah, saling menghormati), bukan sebagai simbol dekoratif.

Sprint 4 hanya mencakup **Stasiun 1 (Garut)** dan layar umum. Aset stasiun lain dibuat di tahap berikutnya (lihat bagian 7).

---

## 2. Gaya visual

| Aspek | Arahan |
|---|---|
| Gaya | 2.5D kartun: bervolume, cute, modern, ekspresif, sesuai usia. Lebih ringan daripada 3D penuh. |
| Palet dominan | Pink pastel, biru muda, putih. |
| Aksen | Kuning lembut dan koral. |
| Garis | Tepi tinta gelap yang tegas boleh dipakai agar bentuk tetap jelas di layar kecil. |
| Suasana Garut | Pink dan mint (Bagian 6): peron, rumah, sekolah, taman. |
| Hindari | Kesan menakutkan, sedih berkepanjangan, kilatan, latar medis yang seram. |

**Warna yang sudah dipakai aplikasi** (gunakan atau selaraskan):

| Nama | Hex | Dipakai untuk |
|---|---|---|
| Tinta | `#1f2433` | Teks dan garis tepi |
| Tinta lembut | `#454c63` | Teks pendukung |
| Putih | `#ffffff` | Latar utama |
| Pink pastel | `#fbe3ec` | Kartu kasus, sorotan |
| Pink tua | `#f4c3d5` | Tepi kartu |
| Biru muda | `#dff0fb` | Kartu informasi |
| Biru muda tua | `#b9dcf3` | Tepi kartu |
| Kuning lembut | `#fdf1c7` | Tiket, catatan |
| Koral | `#f59e8b` | Rel, aksen |
| Berry | `#a8325e` | Tombol utama |

**Teks tidak diletakkan di atas ilustrasi yang ramai.** Aplikasi menulis semua teks sendiri, termasuk judul, nama stasiun, dan catatan, agar tetap terbaca, bisa diterjemahkan, dan bisa dibacakan pembaca layar. Karena itu, **ilustrasi tidak boleh memuat teks**, kecuali papan nama stasiun dan papan judul peta yang disebut di bawah. Kalau papan itu memuat teks, kirim juga versi tanpa teks.

---

## 3. Aturan wajib

1. **Tanpa logo resmi KAI** dan tanpa livery kereta yang identik dengan kereta sungguhan, agar tidak terkesan sebagai produk resmi atau didukung KAI.
2. **Tanpa logo merek nyata** di mana pun: sepatu, tas, ponsel, papan iklan.
3. **Tidak menjiplak foto.** Bangunan dan tempat digambar ulang dari foto acuan yang diambil tim sendiri atau yang lisensinya jelas. Catat sumber setiap foto acuan.
4. **Ciri khas bangunan dipertahankan** (bentuk atap, jendela, jam, warna dinding) agar mudah dikenali. Detail kecil boleh disederhanakan.
5. **Atribut karakter tidak berubah antarstasiun.** Identitas tiap stasiun muncul lewat bangunan, lingkungan, dan aksen, bukan lewat busana karakter.
6. **Peran setara.** Kedua karakter sama-sama memimpin, berbicara, dan mendukung. Perempuan tidak selalu ditolong, dan laki-laki juga boleh tampak cemas atau meminta dukungan.
7. **Tidak menyiratkan tinggal bersama.** Adegan rumah selalu memperlihatkan rumah masing-masing secara terpisah.
8. **Tanpa kilatan, efek berkedip, atau suara otomatis.** Semua aset Sprint 4 berupa gambar statis.
9. **Orang di latar** (penumpang, petugas, keluarga) dibuat fiktif dan beragam. Tidak boleh menyerupai orang nyata.

---

## 4. Karakter

Nama sementara: **Nala** (perempuan) dan **Raka** (laki-laki). Nama final ditetapkan Raisa; atribut berikut berasal dari Bagian 5 dokumen konsep.

| Aspek | Nala | Raka |
|---|---|---|
| Busana | Kerudung pink panjang sedada; tunik pink; rok kotak pink muda berdasar putih | Kemeja biru; celana panjang putih |
| Tas | Ransel sedang biru muda | Tas selempang laptop biru tua |
| Sepatu | Sneakers pink kasual, tanpa logo merek | Sepatu tertutup bertali putih |
| Rambut | Tertutup kerudung | Pendek, rapi, modern |

### Aset K1 — Lembar karakter (per karakter)
- Tampak **depan, samping, dan belakang**, dengan skala tubuh tetap dan garis bantu tinggi badan bersama, sehingga perbandingan tinggi keduanya konsisten.
- Palet busana dengan kode hex.
- **Lima ekspresi:** senang, ragu, sedih, tenang, berharap. Ekspresi sedih tetap lembut, tidak dramatis.
- **Pose yang dipakai di aplikasi:**
  - berdiri menyapa (layar Mulai, pembuka stasiun);
  - berbicara atau menjelaskan (dialog);
  - duduk membaca kartu (Halte Jeda);
  - berjalan membawa tas (peron).
- Satu gambar keduanya berdiri berdampingan, dengan jarak wajar seperti teman.

---

## 5. Daftar aset Sprint 4

Ukuran adalah ukuran tampil di ponsel lebar 360 px. Kirim pada **2× ukuran itu** bila berupa bitmap. **SVG lebih disukai** untuk semua aset yang memungkinkan.

| Kode | Aset | Dipakai di | Ukuran tampil (lebar × tinggi) | Isi | Teks alternatif (draf) |
|---|---|---|---|---|---|
| K1 | Lembar karakter Nala dan Raka | Acuan semua aset | — | Lihat bagian 4 | — |
| A1 | Kereta MARAI tampak samping | Layar Mulai; penanda posisi di peta | 320 × 120; versi kecil 48 × 48 | Kereta fiktif berwarna pink, biru muda, dan putih dengan aksen kuning. Lokomotif dan dua gerbong. Bukan replika kereta sungguhan. | “Kereta MARAI” (sering dekoratif) |
| A2 | Ilustrasi layar Mulai | Layar Mulai | 328 × 200 | Nala dan Raka di samping kereta MARAI, menyapa pemain. Latar peron sederhana. | “Nala dan Raka berdiri di samping kereta MARAI, siap berangkat” |
| A3 | Latar peta “Jelajah Jawa Barat” | Layar Peta | 360 lebar, tinggi panjang dan bisa disambung (lihat catatan peta) | Perbukitan, sawah, pepohonan Jawa Barat; rel berkelok dari bawah ke atas; papan START dan kereta di bawah; Stasiun Harapan di puncak dengan bendera FINISH dan matahari. | Dekoratif (isi peta dibacakan dari teks aplikasi) |
| A4 | Papan judul peta dari kayu | Atas layar Peta | 328 × 96 | Papan kayu dengan ruang untuk judul. Kirim versi **tanpa teks** (teks ditulis aplikasi) dan, bila diinginkan, versi berisi logo MARAI. | Dekoratif |
| A5 | Bangunan Stasiun Garut, versi kecil | Penanda Stasiun Garut di peta | 96 × 72 | Bangunan utama baru Stasiun Garut (sisi barat), disederhanakan. | “Ilustrasi Stasiun Garut” |
| A6 | Bangunan Stasiun Garut, versi besar | Atas layar Pembuka Stasiun 1 | 328 × 180 | Peron Stasiun Garut, pagi hari, Gunung Papandayan di kejauhan (sesuai `setting` di konten). Papan nama stasiun memakai tipografi dan warna MARAI. Detail bangunan lama di sisi timur boleh menjadi aksen. | “Peron Stasiun Garut pada pagi hari, dengan Gunung Papandayan di kejauhan” |
| A7 | Gunung Papandayan | Kartu catatan jalur menuju Garut | 120 × 80 | Gunung berkawah, udara sejuk, jalur pendakian. | “Ilustrasi Gunung Papandayan di Garut” |
| A8 | Penanda stasiun terkunci | Peta (Bandung, Cianjur, Sukabumi, Harapan) | 96 × 72 | Siluet bangunan netral dengan gembok. Dipakai sementara sampai bangunan stasiun lain dibuat. | “Stasiun terkunci” |
| A9 | Halte Jeda | Layar Halte Jeda | 328 × 180 | Halte kecil bernuansa Garut. Kereta berhenti perlahan, tanpa kerusakan atau bencana. Nala dan Raka duduk berdampingan membuka kartu materi. Suasana tenang. | “Nala dan Raka duduk di halte kecil sambil membaca kartu materi” |
| A10 | Gangguan kereta, panel 1 | Peristiwa cerita | 328 × 180 | Kereta berhenti di Garut; petugas fiktif memeriksa dengan tenang; penumpang menunggu. | “Petugas memeriksa kereta yang berhenti di Stasiun Garut” |
| A11 | Gangguan kereta, panel 2 | Peristiwa cerita | 328 × 180 | **Dua rumah terpisah dalam satu panel terbelah:** Nala di rumahnya dan Raka di rumahnya, masing-masing beristirahat, menulis jurnal, dan membaca pesan dukungan dari keluarga atau sahabat. Lelah tetapi tenang; tanpa kesedihan berkepanjangan. | “Nala dan Raka beristirahat dan menulis jurnal di rumah masing-masing” |
| A12 | Gangguan kereta, panel 3 | Peristiwa cerita | 328 × 180 | Keduanya kembali ke peron dan naik kereta. | “Nala dan Raka kembali ke peron dan naik kereta” |
| A13 | Tiket Kenal Diri | Ringkasan stasiun | 328 × 120 | Karcis kertas bergaya MARAI dengan tepi berlubang. Kirim versi tanpa teks (nama tiket ditulis aplikasi). | Dekoratif (nama tiket dibacakan dari teks) |
| A14 | Ilustrasi kecil Cek Awal (opsional) | Layar Cek Awal | 120 × 96 | Kedua karakter di loket tiket, sebelum berangkat. | “Nala dan Raka bersiap di loket sebelum berangkat” |

**Catatan peta (A3).** Daftar stasiun, tombol, dan status (terkunci, kamu di sini, tiket didapat) tetap berupa elemen aplikasi agar bisa dipakai dengan papan ketik dan pembaca layar. Latar peta hanya berfungsi sebagai **dekorasi di belakangnya**. Karena itu:
- Buat latar sebagai potongan vertikal yang bisa disambung tanpa terlihat batasnya. Bagian bawah memuat START, bagian atas memuat Harapan dengan FINISH, dan bagian tengah bisa diulang untuk tiap jalur.
- Tempatkan rel di **sisi kiri** (sekitar 40 px dari tepi kiri), karena kartu stasiun aplikasi berada di sisi kanan.
- Jaga area di belakang kartu tetap tenang, misalnya dengan warna lembut dan tanpa detail padat, agar teks tetap kontras.

---

## 6. Ketentuan teknis

- **Format:**
  - SVG untuk aset yang memungkinkan (karakter, kereta, penanda, tiket, papan);
  - WebP atau PNG transparan pada 2× ukuran tampil untuk ilustrasi yang sangat detail;
  - setiap bitmap sebaiknya di bawah 200 KB.
- **Latar transparan** untuk karakter, kereta, penanda, dan papan.
- **SVG bersih:**
  - tanpa teks yang belum dikonversi;
  - tanpa gambar bitmap tersemat;
  - tanpa skrip;
  - tanpa font eksternal;
  - nama layer yang jelas.
- **Nama file:** huruf kecil dengan tanda hubung, sesuai kode. Contoh: `a6-stasiun-garut-besar.svg`, `k1-nala-depan.svg`.
- **Berkas sumber:** sertakan file kerja berlapis (Figma, AI, PSD, atau setara) untuk revisi.
- **Gerak:** tidak ada di Sprint 4. Bila animasi ditambahkan kelak, setiap animasi wajib punya versi statis dan dapat dimatikan (`prefers-reduced-motion`).

---

## 7. Aset tahap berikutnya (bukan Sprint 4)

Dicatat agar gaya disiapkan konsisten sejak awal. **Belum perlu dikerjakan.**

- Bangunan Stasiun Bandung (satu sisi pintu masuk yang dipakai konsisten), Cianjur, dan Sukabumi; versi kecil dan besar.
- Tempat ikonik: Gedung Sate (Bandung), Curug Citambur (Cianjur), Geopark Ciletuh-Palabuhanratu dengan tebing dan pantai (Sukabumi; jangan dibuat mirip air terjun Cianjur).
- Gempa ringan, tiga panel: guncangan dan kereta berhenti; suasana gelap **tanpa kilatan**; lampu darurat, saling menenangkan, dan arahan petugas. Tidak menggambarkan evakuasi ke jalur kereta.
- Stasiun Harapan: bangunan fiktif bergaya stasiun lama Priangan, matahari di depan stasiun, keluarga, sahabat, guru, dan pasangan dewasa yang saling membantu dengan peran sama aktif.
- Tiket Kelola Diri, Siap Bersama, Bijak Digital, dan Lencana Pelajar MARAI (bukan sertifikat).

---

## 8. Keputusan yang perlu Raisa tetapkan sebelum ilustrator mulai

| # | Keputusan | Status |
|---|---|---|
| 1 | Nama final kedua karakter | Sementara: Nala dan Raka |
| 2 | Apakah logo MARAI sudah ada (dari rancangan visual pemilik) atau perlu dibuat | Belum diketahui |
| 3 | Gunung Papandayan atau Situ Cangkuang sebagai tempat ikonik Garut | Dokumen memilih Papandayan; Situ Cangkuang sebagai alternatif |
| 4 | Foto acuan Stasiun Garut (bangunan baru, sisi barat) yang lisensinya jelas | Perlu disediakan tim |
| 5 | Ilustrator dan cakupan hak pakai | Lihat bagian 9 |

---

## 9. Hak pakai

Pastikan ada kesepakatan tertulis bahwa aset dapat dipakai MARAI di web, aplikasi Android, materi promosi, dan publikasi penelitian. Sertakan juga izin untuk mengubah ukuran dan warna aset. Bila ilustrator memakai foto acuan, daftar sumbernya ikut diserahkan.

---

## 10. Cara serah terima dan pemeriksaan

1. Ilustrator mengirim **sketsa kasar** lebih dulu: K1, A2, A3, dan A6.
2. Raisa memeriksa sketsa dengan daftar di bawah, lalu ilustrator melanjutkan ke versi final.
3. Aset final dikirim beserta berkas sumber dan daftar foto acuan.
4. Tim pengembang memasang aset, mengisi teks alternatif di konten, lalu memeriksa tampilan di 360 px dan desktop.

**Daftar periksa setiap aset:**
- [ ] Tidak ada logo KAI, livery identik, atau logo merek.
- [ ] Atribut karakter sesuai lembar karakter.
- [ ] Peran kedua karakter setara; tidak ada kesan tinggal bersama.
- [ ] Tidak ada teks di gambar (kecuali papan nama stasiun), atau versi tanpa teks ikut dikirim.
- [ ] Tetap jelas saat ditampilkan pada lebar 360 px.
- [ ] Tidak ada kilatan, kesan menakutkan, atau kesedihan berlebihan.
- [ ] Ukuran dan format sesuai bagian 5 dan 6.
- [ ] Teks alternatif disetujui Raisa.
