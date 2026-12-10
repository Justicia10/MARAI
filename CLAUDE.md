# MARAI — Main Bareng Raisa

Game edukasi kesiapan pranikah berbentuk perjalanan kereta di Jawa Barat (Garut → Bandung → Cianjur → Sukabumi → Stasiun Harapan). Pemilik konsep: Raisa. Target pengguna 17–30 tahun, sebagian di bawah 18.

**Sumber kebenaran:** `docs/konsep-marai-v1.2.md`, dilengkapi `docs/spesifikasi-prototipe-s1.md` (keputusan prototipe; berlaku di atas dokumen konsep bila berbeda). Baca bagian terkait sebelum mengubah mekanisme, konten, atau visual. Jika kode dan dokumen bertentangan, ikuti dokumen dan laporkan perbedaannya. Jika dokumen tidak mengatur sesuatu, tanyakan; jangan mengarang aturan baru.

| Topik | Bagian dokumen |
|---|---|
| Rintangan, kunci, pembahasan | 7 |
| Poin, Halte Jeda, peristiwa cerita | 8 |
| Perpindahan antarstasiun | 9 |
| Stasiun Harapan dan pesan penutup | 10 |
| Cek Awal / Cek Akhir | 11 |
| Layar, UI, aksesibilitas | 13 |
| Peta visual Jawa Barat | 6 |
| Pedoman penulisan soal | Lampiran B |

## Tahap saat ini
**Prototipe perjalanan penuh (setelah Sprint 5):** Cek Awal (12 kasus), Stasiun 1–4 (S1-R1 s.d. S4-R4), peristiwa cerita gangguan kereta dan gempa ringan, Stasiun Harapan, Cek Akhir (set yang tidak dipakai di Cek Awal; urutan dapat diacak untuk penelitian lewat `config.json`), hasil per ranah, ringkasan belajar yang dapat diunduh, refleksi (hanya di memori), lencana, kartu materi, aktivitas pendukung, diskusi bergiliran, pengaturan gerak (guncangan gempa dan kereta melambat di Halte Jeda), narasi suara opsional (tombol Dengarkan lewat Web Speech API browser, tanpa putar otomatis; pesan penutup, peristiwa cerita, dialog pembuka stasiun), PWA luring, halaman privasi, laporan fasilitator agregat tanpa server (kode anonim sukarela di layar Hasil → halaman `/fasilitator`, minimal 5 kode, tidak disimpan), dan aplikasi Android lewat Capacitor (`android/`, APK debug dibangun GitHub Actions; lihat `android/PANDUAN.md`). Keputusan konten yang diambil tanpa menunggu pemilik konsep, beserta hal yang masih terbuka, dicatat di `uji/pertanyaan-untuk-raisa.md`. Ilustrasi disusun oleh `scripts/ilustrasi/gen.py`. Isi belum ditelaah ahli (`reviewedAt: null`); jangan mengisi `reviewedAt` tanpa penelaah sungguhan. Jangan membangun akun, backend, rekaman suara, plugin Capacitor yang mengirim data, atau rilis Play Store kecuali diminta. Laporan fasilitator tidak boleh mengumpulkan data ke server; tetap lewat kode yang diberikan peserta secara sukarela.

## Stack dan perintah
- Vite + React + TypeScript (strict), TanStack Router, Tailwind CSS, shadcn/ui
- Validasi konten: zod · Test: Vitest + Testing Library · Skrip: tsx
- Aplikasi sepenuhnya di sisi klien (SPA statis), tanpa server. Versi yang sama dipakai untuk PWA dan aplikasi Android (Capacitor 8; Capacitor 9 butuh Node 24). Jangan menambah SSR atau fungsi server.
- Package manager: npm.

```bash
npm run dev           # vite
npm run build         # tsc -b && vite build
npm run typecheck     # tsc --noEmit
npm run lint          # eslint .
npm test              # vitest run
npm run check:soal    # tsx scripts/check-soal.ts
npm run android:sync  # build web lalu cap sync android (APK: cd android && ./gradlew assembleDebug)
```
Jika ada skrip di atas yang belum ada di `package.json`, tambahkan dengan nama yang sama.

## Struktur
```
android/               proyek Android (Capacitor 8); PANDUAN.md menjelaskan build, privasi, dan jalan ke Play Store
capacitor.config.ts    konfigurasi Capacitor (webDir dist)
uji/                   daftar periksa uji manual (pembaca layar, perangkat) + butir draf untuk Raisa
aset/                  brief ilustrasi untuk ilustrator (Sprint 4)
.github/ISSUE_TEMPLATE/ formulir laporan: temuan uji, sesi uji pengguna, keputusan konten
docs/                  konsep-marai-v1.2.md, spesifikasi-prototipe-s1.md (jangan diubah tanpa diminta)
src/content/           bank soal & teks (JSON) — SATU-SATUNYA tempat konten
  stations/s1.json …   rintangan per stasiun (+ pembuka, dialog, kartu Halte Jeda, varian ringan)
  evaluation/set-a.json, set-b.json
  config.json          butir Set A/B yang dipakai (12 + 12) dan urutan set untuk penelitian
  places.json          kota, stasiun acuan, tempat ikonik, catatan jalur
  illustrations.json   slot ilustrasi: file, alt, dekoratif (file di src/assets/ilustrasi/)
  story-events.json     teks panel peristiwa cerita: gangguan kereta, gempa ringan
  characters.json      nama karakter (token {namaP}/{namaL})
  help-contacts.json   kontak bantuan (ditinjau ulang menjelang rilis)
  ui-text.json         teks UI tetap
  references.json      daftar rujukan Bagian 15 (dirujuk dengan nomor)
  library.json         isi Pustaka (rujukan ayat dan terjemahan Kemenag)
  schema.ts            skema zod untuk semua file konten
  checks.ts            aturan pemeriksaan soal (dipakai check:soal dan test)
  index.ts             loader: memvalidasi dan mengekspor konten
src/game/              logika murni (tanpa React): scoring, progress, halteJeda, storyEvents,
                       journey, summary, practice, evaluation, activities, persistence, settings, facilitator
src/game/__tests__/    test logika
src/lib/storage.ts     pembungkus localStorage (try/catch); satu-satunya akses penyimpanan
src/lib/learningSummary.ts  teks ringkasan belajar yang diunduh (tanpa refleksi)
src/lib/platform.ts    isNativeApp(): deteksi WebView Capacitor tanpa mengimpor @capacitor/core
src/lib/files.ts       unduh .txt / salin teks (unduhan disembunyikan di aplikasi Android)
src/lib/facilitatorReport.ts  teks laporan kelompok untuk fasilitator
src/lib/speech.ts      narasi suara (Web Speech API, try/catch; hanya teks aplikasi, tidak pernah jawaban)
src/lib/text.ts        t(): teks UI dari ui-text.json (komponen tidak menulis teks sendiri)
src/state/journey.tsx  context React: state perjalanan + simpan otomatis (memanggil src/game)
src/state/settings.tsx context React: pengaturan gerak dan narasi (kunci marai:settings:v1, terpisah dari kemajuan)
src/routes/__tests__/  test layar (Testing Library)
.github/workflows/     periksa di setiap PR; deploy GitHub Pages dari main (router memakai hash)
src/routes/            layar: mulai, cek-awal, peta, stasiun, rintangan, peristiwa, ringkasan, latihan, pustaka, bantuan,
                       harapan, cek-akhir, hasil, privasi, pengaturan, fasilitator
public/                manifest PWA, ikon, sw.js (daftar precache diisi saat build oleh vite.config.ts)
src/components/        UI; komponen tidak boleh mengandung teks soal
scripts/check-soal.ts  pemeriksa bank soal
scripts/ilustrasi/gen.py  generator ilustrasi SVG (python3; menulis ke src/assets/ilustrasi/)
scripts/android/ikon.py   ikon peluncur dan layar pembuka Android dari public/ikon/ (npm run android:ikon)
```
Logika game di `src/game/` harus berupa fungsi murni dan dapat dites tanpa UI. Komponen hanya membaca state dan memanggil fungsi tersebut.

## Model konten
ID mengikuti dokumen: rintangan `S1-R1`…`S4-R4`; evaluasi `A1.1`…`A6.2` (Set A) dan `B1.1`…`B6.2` (Set B). Setiap butir memuat minimal:
`id`, `version`, `case`, `question`, `options[]` (`id`, `text`, `feedback`, `halfRight?`), `answerKey`, `reasons[]` (`id`, `text`, `feedback`), `reasonKey`, `explanation`, `sources[]` (nomor rujukan), `needsSource?`, `needsExpertReview?`, `reviewedAt` (null = belum ditelaah ahli).
- **Rintangan** juga memuat `title`, `format` (`multiple-choice` | `true-false`), `solution`, `values`, `domains` (`[utama, tambahan?]`), `halteCard`, `topicWarning?`, `lightVariant?`, `supportActivity?`. Versi ringan adalah `lightVariant` dengan ID yang sama (bukan butir terpisah); nilai, kartu Halte Jeda, dan rujukan dipakai bersama.
- **Butir evaluasi** juga memuat `domain` (satu ranah) dan `relatedObstacles`; `question` opsional.
- Semua opsi dan alasan, termasuk kunci, wajib punya `feedback`.

Kunci jawaban hanya ada di file konten. Jangan menampilkannya di UI sebelum pemain mengirim jawaban, dan jangan menulisnya langsung di komponen.

## Aturan mekanisme (wajib, harus ada test-nya)
1. **Poin per rintangan:** tindakan 60 + alasan 40, **hanya dari pengiriman pertama** tiap bagian. Bagian yang salah bernilai 0 dan perbaikannya tidak menambah poin. Maksimum 300/300/300/400, total 1.300.
2. **Catatan percobaan pertama bersifat tetap.** Mengulang rintangan atau stasiun tidak pernah mengubahnya.
3. **Rintangan selesai** setelah tindakan dan alasan benar, berapa pun poinnya. **Tiket** diberikan setelah semua rintangan stasiun selesai, tanpa skor minimum.
4. **Halte Jeda:** dua pengiriman keliru berturut-turut pada rintangan yang sama (tindakan atau alasan) → Halte Jeda → kembali ke **rintangan aktif**. Hitungan direset setelah Halte Jeda dan setelah pengiriman benar. Tidak ada batas percobaan total. Tidak pernah ada pengulangan otomatis dari awal stasiun.
5. **Lewati** (Halte Jeda atau peristiwa cerita) tidak mengubah poin, status, maupun posisi.
6. **Peristiwa cerita tidak pernah dipicu jawaban.** Gangguan kereta muncul setelah tiket Stasiun 1; gempa ringan muncul di pembuka Stasiun 2.
7. **Ulang stasiun sukarela** tidak menghapus tiket, catatan poin, atau kemajuan stasiun lain.
8. Stasiun Harapan terkunci sampai empat tiket didapat.
9. **Cek Awal:** pembahasannya tidak ditampilkan sampai perjalanan selesai. **Cek Akhir:** satu kasus dihitung tepat hanya bila tindakan **dan** alasan benar pada percobaan pertama. Hasil evaluasi terpisah dari 1.300 poin perjalanan.
10. Rintangan dengan poin < 100 ditandai “layak dibaca ulang” di ringkasan stasiun.
11. Jeda/lanjut mempertahankan kemajuan. Memulai perjalanan baru wajib meminta konfirmasi.

Setiap perubahan pada `src/game/` harus disertai atau memperbarui test untuk aturan yang tersentuh.

## Aturan konten dan soal
- Ubah teks soal **hanya** di `src/content/`, lalu jalankan `npm run check:soal`. Pemeriksa harus gagal bila:
  - rasio panjang opsi terpanjang/terpendek > 1,2 (berlaku untuk opsi tindakan dan pilihan alasan);
  - kunci menjadi opsi terpanjang pada lebih dari sekitar 1/3 soal dalam satu set;
  - posisi kunci menumpuk di satu huruf;
  - ada butir yang tidak lolos skema zod.
- **Jangan mengubah isi medis, psikologis, hukum, atau nilai agama atas inisiatif sendiri.** Bila menemukan kesalahan, laporkan dan tandai butir tersebut dengan `needsExpertReview: true`.
- Kontak bantuan (SAPA 129, dll.) disimpan di satu file konten agar mudah ditinjau ulang menjelang rilis.

## Privasi dan keamanan (target pengguna termasuk di bawah 18 tahun)
- Prototipe tidak memakai akun dan backend. Kemajuan disimpan di `localStorage` dengan kunci berversi (`marai:progress:v1`) dan fungsi migrasi. Baca dan tulis dibungkus `try/catch`.
- **Jangan pernah mengumpulkan atau menyimpan** data kesehatan, pengalaman seksual atau kekerasan, pendapatan nyata, identitas pasangan, ataupun isi refleksi pribadi. Refleksi hanya hidup di memori sesi.
- Tidak ada analytics pihak ketiga, pelacak, atau iklan.
- Jangan pernah membuat AI atau logika yang menilai kelayakan menikah.

## UI, aksesibilitas, dan bahasa
- Target WCAG 2.2 AA: kontras ≥ 4,5:1, target sentuh ≥ 44×44 px, bisa dioperasikan dengan papan ketik dan pembaca layar.
- Setiap drag-and-drop wajib punya alternatif tombol. Hormati `prefers-reduced-motion`. Efek guncangan dapat dimatikan, tanpa kilatan dan tanpa suara otomatis.
- Kartu opsi jawaban berukuran seragam, agar panjang teks tidak menonjol. Hasil tidak boleh ditandai dengan warna merah/hijau saja; sertakan ikon dan teks.
- Topik sensitif (S1-R2, S3-R2) menampilkan pemberitahuan topik dan tautan ke versi kasus ringan.
- Tombol jeda/keluar selalu tersedia, dan halaman bantuan dapat diakses dari mana saja tanpa syarat poin.
- Teks UI berbahasa Indonesia; nama kode berbahasa Inggris. **Kata yang dilarang di UI:** “layak/tidak layak menikah”, “gagal” untuk pemain, “siap X%”, peringkat, dan prediksi keberhasilan pernikahan.
- Mobile-first, satu kolom di ponsel.

## Visual
- Gaya 2.5D kartun. Palet: pink pastel, biru muda, dan putih, dengan aksen kuning lembut dan koral; teks berwarna tinta gelap. Font: Nunito Sans.
- Peta vertikal “Jelajah Jawa Barat”: START di bawah, Stasiun Harapan di puncak. Setiap jalur punya satu kartu catatan dengan satu tempat ikonik (data dari `places.json`).
- Atribut karakter tidak berubah antarstasiun.
- **Dilarang:** logo resmi KAI, livery kereta yang identik dengan kereta sungguhan, logo merek nyata, dan aset hasil menjiplak foto. Setiap gambar wajib punya `alt` berbahasa Indonesia.

## Cara kerja
- Sebelum mengerjakan tugas yang menyentuh mekanisme, sebutkan aturan nomor berapa yang relevan.
- Untuk perubahan yang lebih dari satu file, susun rencana singkat dulu.
- Jangan menambah dependensi baru tanpa alasan yang jelas. Utamakan yang sudah ada.
- Jangan mengubah `docs/` kecuali diminta. Bila implementasi menunjukkan dokumen perlu direvisi, tulis usulannya di ringkasan akhir.

## Definition of done
- [ ] `typecheck`, `lint`, `test`, dan `check:soal` lulus
- [ ] Aturan mekanisme yang tersentuh punya test
- [ ] Tidak ada teks soal di komponen dan tidak ada data pribadi yang disimpan
- [ ] Bisa dioperasikan dengan papan ketik; gerakan menghormati reduced motion
- [ ] Dicek di viewport ponsel (360 px) dan desktop
