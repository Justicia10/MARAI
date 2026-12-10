# Keputusan konten dan pertanyaan terbuka

Prototipe MARAI: https://justicia10.github.io/MARAI/

Dokumen ini semula berisi pertanyaan untuk Raisa. Atas arahan pengembang (10 Desember 2026), keputusan tidak lagi ditunda menunggu jawaban. Pengembang mengambil keputusan berdasarkan dokumen konsep, spesifikasi, dan sumber resmi. Semua keputusan di bawah bisa dibatalkan Raisa kapan saja, cukup dengan mengubah file di `src/content/`.

Bagian terakhir berisi hal yang **tidak bisa** diputuskan pengembang, karena membutuhkan orang, akun, atau persetujuan.

---

## A. Keputusan konsep

| No | Keputusan | Dasar |
|---|---|---|
| A1 | Nilai Islami tetap identitas inti. | Bagian 1 dokumen konsep |
| A2 | Poin = Catatan Pemahaman Awal; tanpa papan peringkat. | Bagian 8 |
| A3 | Kereta mogok setelah tiket Stasiun 1; gempa ringan di pembuka Stasiun 2. Setelah gempa, pemain langsung masuk pembuka Stasiun 2. | Bagian 8, aturan 6 |
| A4 | Stasiun Harapan fiktif, setelah Sukabumi, di puncak peta. | Bagian 6 |
| A5 | Edisi Hurlock belum dipastikan; rujukan 12 tetap tanpa edisi karena tidak memengaruhi isi game. | — |

## B. Identitas dan visual

| No | Keputusan |
|---|---|
| B1 | Nama karakter: **Nala** (perempuan) dan **Raka** (laki-laki). Ditetapkan (`characters.json`, `provisional: false`). |
| B2 | Stasiun Garut memakai bangunan baru (sisi barat). |
| B3 | Stasiun Bandung memakai bangunan lama sisi selatan (gaya art deco, jendela kaca patri). |
| B4 | Tempat ikonik: Gunung Papandayan, Gedung Sate, Curug Citambur, Geopark Ciletuh-Palabuhanratu. |
| B5 | "Lencana Pelajar MARAI" dan "Stasiun Harapan — Premarital Readiness". |
| B6 | Ilustrasi dibuat oleh pengembang dengan generator `scripts/ilustrasi/gen.py` (gaya 2.5D kartun). Bangunan digambar dari bentuk umum tiap stasiun, bukan jiplakan foto, tanpa logo KAI, tulisan, atau livery kereta sungguhan. Semua slot di `illustrations.json` kini `placeholder: false`. |

## C. Isi evaluasi

| No | Keputusan |
|---|---|
| C1 | Tetap (a): Cek Awal 6 kasus, Cek Akhir 12 kasus. Layar hasil membandingkan per ranah, bukan angka total. |
| C2 | Batas penumpukan posisi kunci: paling banyak 50% per huruf dalam satu set. |

## D. Teks yang disusun pengembang

| No | Keputusan |
|---|---|
| D1–D9 | Disetujui sebagai teks yang berlaku. Teks adegan cerita kini `draft: false`. |
| D10 | Pertanyaan pemandu kartu Halte Jeda dibuat lebih umum agar tidak mengarah ke kunci (spesifikasi butir 3), mis. S1-R2 menjadi "batas apa saja yang muncul dalam kasus ini?". Ini mengubah teks S1 di spesifikasi. |
| D11 | Awalan "Tepat." dihapus dari umpan balik jawaban benar (34 tempat), karena label "Tepat" sudah tampil di layar. Ini mengubah teks S1 di spesifikasi. |
| D12 | Pengecoh tambahan di aktivitas S4-R1 dipertahankan. |
| D13 | Solusi S3-R2 merujuk ke halaman Bantuan. |
| D14 | Versi kasus ringan S3-R2 dipertahankan. |

## E. Rujukan dan kontak (diperiksa 10 Desember 2026)

**E1. Telaah isi.** Pengembang memeriksa isi kesehatan, relasi, ekonomi, dan rumah tangga terhadap sumber yang dirujuk. Hasilnya: tidak ada kesalahan fakta yang ditemukan.
- **S3-R1 (kesehatan prakonsepsi):** asam folat 400 µg/hari sejak mulai mencoba hamil sampai 12 minggu sesuai WHO (rujukan 2). Talasemia diperlakukan sebagai kelainan genetik yang perlu konfirmasi dan konseling. Skrining tidak menentukan kelayakan menikah (rujukan 3–4).
- **S3-R2 (relasi):** perilaku mengontrol dan kekerasan psikologis termasuk kekerasan oleh pasangan menurut WHO (rujukan 21). Konseling berdua tidak diutamakan bila ada kontrol atau kekerasan.

`reviewedAt` tetap `null` dan S3-R2 tetap `needsExpertReview: true`. Pemeriksaan pengembang bukan telaah oleh ahli, sehingga penanda ini tidak diubah. Penanda ini tidak memblokir apa pun; banner situs menyebut "belum ditelaah ahli".

**E2. Rujukan baru** (`references.json`):
- 18 — Kemenag RI 2017, *Fondasi Keluarga Sakinah: Bacaan Mandiri Calon Pengantin*
- 19 — OJK, *Buku Saku Cerdas Mengelola Keuangan*
- 20 — ILO 2018, *Care work and care jobs*
- 21 — WHO, lembar fakta *Violence against women*
- 22 — Kemenkes, FAQ Healing119.id
- 23 — Qur’an Kemenag

Butir yang tadinya belum bersumber kini punya rujukan:

| Butir | Rujukan |
|---|---|
| S3-R3 | 18, 19, 20 |
| A3.x, B3.x | 18, 19 |
| A4.x, B4.x | 18, 20 |

S3-R2 juga ditambah rujukan 21.

**E3. Terjemahan ayat:** dikutip dari Qur’an Kemenag (quran.kemenag.go.id) dan ditampilkan di Pustaka. Daftar ayat tetap. Ini mengubah spesifikasi butir 15, yang sebelumnya menunda terjemahan.

**E4. Kontak bantuan** (`help-contacts.json`):
- **SAPA 129:** telepon 129, WhatsApp 08111-129-129, dan formulir daring. Sesuai situs resmi.
- **Healing119 (koreksi):** sebelumnya tercantum telepon 119 dan sebuah nomor WhatsApp. Yang benar adalah **119 ekstensi 8**, buka 24 jam. Chat WhatsApp diakses lewat tombol di healing119.id. Nomor WhatsApp lama dihapus karena tidak tercantum di sumber resmi (FAQ Kemenkes).
- **Ditambah UPTD PPA Provinsi Jawa Barat:** WhatsApp 0852-2220-6777, sesuai jabarprov.go.id.
- **112:** tetap, dengan catatan ketersediaan di daerah.

## F. Aktivitas dan fitur

**F1. Aktivitas pendukung kini lengkap.**
- **S1-R1:** tiga kartu jurnal yang dibuka satu per satu. Tidak ada isian, jadi tidak ada yang tersimpan.
- **S3-R2:** dialog dua giliran (kebutuhan dan batas masing-masing), lalu pilih kesepakatan. Disertai catatan keselamatan dan privasi.
- **S3-R3:** setelah rencana anggaran, ada pembagian tugas berdasarkan jadwal. Bagian ini adalah bahan diskusi tanpa jawaban tunggal.

**F6. Cek Awal memakai 12 kasus.** Spesifikasi butir 1 memakai 6 kasus untuk prototipe awal, sedangkan Bagian 11 dan produk penuh memakai 12. Karena perjalanan dan Cek Akhir (12 kasus) sudah lengkap, `config.json` kini memakai A1.1–A6.2. Perbandingan per ranah menjadi setara (0–2 per ranah). Simpanan lama yang dimulai dengan 6 kasus tetap memakai daftar kasusnya sendiri, dan layar Hasil menjelaskan perbedaan jumlahnya.

**F7. Urutan set untuk penelitian (Bagian 11A).** `config.json` → `"researchSetOrder"`: `"tetap"` (bawaan; Set A lalu Set B) atau `"acak"` (setiap perjalanan baru diundi; bila Set B keluar lebih dulu, Cek Akhir memakai Set A). Hasil undian tidak dikirim ke mana pun. Untuk analisis penelitian tetap dibutuhkan cara pengumpulan data yang disetujui etik (lihat F4).

**F8. Pengaturan gerak (Bagian 8, 12, 13).** Halaman **Pengaturan** (tautan di kaki halaman): animasi mengikuti perangkat (bawaan), nyala, atau mati. Animasinya ringan: panel pertama gempa bergoyang kecil dua kali tanpa kilatan, dan di Halte Jeda kereta masuk lalu melambat sebelum kartu materi muncul. Tanpa animasi, keduanya menjadi panel statis dengan isi yang sama. Pilihan disimpan di perangkat dengan kunci terpisah (`marai:settings:v1`) dan bukan data pribadi.

**F9. Diskusi bergiliran di satu perangkat (Bagian 12).** Di bawah setiap pembahasan rintangan ada tiga langkah umum: orang pertama menyampaikan pilihan dan alasannya, orang kedua mengulang lalu menyampaikan pandangannya, lalu berdua menyebut satu kesepakatan dan satu hal yang ingin dicari tahu. Tanpa isian teks dan tanpa penyimpanan. Teksnya ada di `ui-text.json` → `turns.*`.

**F10. Ringkasan belajar yang dapat diunduh (Bagian 12).** Tombol di layar Hasil membuat file `ringkasan-belajar-marai.txt` di perangkat. Isinya: hasil per ranah, rintangan terkait, rintangan perjalanan yang layak dibaca ulang, dan kontak bantuan. Pilihan refleksi tidak pernah disertakan.

**F11. Narasi suara opsional (Bagian 10 dan 12).** Dibuat atas permintaan pengembang. Tombol **Dengarkan** ada pada pesan penutup Stasiun Harapan, panel peristiwa cerita, dan dialog pembuka stasiun. Suaranya memakai teks-ke-ucapan bawaan perangkat atau browser (Web Speech API, bahasa Indonesia; suara di perangkat didahulukan), tanpa dependensi baru. Suara tidak pernah diputar otomatis, dan teks selalu tampil. Di Pengaturan, narasi bisa dibuat lebih lambat atau tombolnya disembunyikan. Catatan privasi: sebagian browser memakai layanan suara daring, tetapi yang dibacakan hanya teks aplikasi, tidak pernah jawaban atau refleksi.

**F12. Laporan fasilitator tanpa server (Bagian 12 dan 14B).** Dibuat atas permintaan pengembang.
- Bagian 14B mewajibkan kebijakan data sebelum ada pengumpulan apa pun. Karena itu MARAI tetap **tidak mengumpulkan data**.
- Peserta bisa menampilkan kode anonim di layar Hasil, misalnya `MARAI1-A222122-212222-0000000100000-K`. Isinya hanya set Cek Awal, jumlah kasus tepat per ranah (0–2), dan rintangan yang layak dibaca ulang. Kode itu diberikan sendiri kepada fasilitator.
- Fasilitator menempelkan kode di halaman **Untuk fasilitator**. Laporan baru dibuka setelah minimal 5 kode, dihitung di perangkat fasilitator, dan tidak disimpan.
- Yang perlu ditetapkan Raisa atau lembaga pemakai: cara mengumpulkan kode di kelas (mis. formulir tanpa kolom nama), siapa yang boleh melihat laporan, dan berapa lama catatan fasilitator disimpan.

**F13. Aplikasi Android (Bagian 14A).** Dibuat atas permintaan pengembang, berbeda dari kalimat "Tidak ada APK yang dibuat pada tahap ini".
- Proyek Capacitor ada di `android/`. GitHub Actions membangun APK debug untuk uji.
- Aplikasinya tanpa izin INTERNET, tanpa cadangan cloud, dan tanpa plugin tambahan.
- Narasi suara tidak tersedia di WebView, dan unduhan diganti tombol Salin.
- Rilis Play Store belum dilakukan. Langkahnya ada di `android/PANDUAN.md`.

---

## Masih terbuka (butuh orang, akun, atau persetujuan)

Hal-hal ini tidak bisa diputuskan dari dokumen atau sumber:

- **Penelaah ahli (E1):** nama atau lembaga untuk lima bidang di Bagian 11D, bila ingin mengisi `reviewedAt`.
- **F2 Rekaman suara:** narasi saat ini memakai teks-ke-ucapan perangkat (F11). Bila ingin suara manusia (mis. suara Raisa), butuh pengisi suara dan rekaman.
- **F3 Laporan fasilitator:** versi tanpa server sudah ada (F12). Kebijakan penggunaannya di kelas masih perlu ditetapkan.
- **F4 Penelitian:** butuh persetujuan etik.
- **F5 Rilis Play Store:** APK debug sudah ada (F13). Rilis butuh pemilik akun Play Console, kunci penandatanganan, dan formulir toko.
- **G1** Apakah repositori dijadikan privat.
- **G2** Izin membagikan situs ke penguji di bawah 18 tahun.
- **G3** Siapa penguji perangkat nyata dan pembaca layar.
