# Aplikasi Android MARAI (Capacitor)

Folder ini berisi proyek Android yang membungkus build web MARAI (`dist/`) dengan Capacitor 8. Isi aplikasi sama dengan versi web. Router memakai hash, jadi semua layar berjalan dari `index.html` di dalam APK.

## Mendapatkan APK untuk uji

Setiap push ke `main` (dan PR yang menyentuh `android/`) menjalankan workflow **APK Android**. Cara mengunduh APK-nya:

1. Buka tab **Actions** di GitHub, lalu pilih run **APK Android** terbaru yang berhasil.
2. Unduh artefak **marai-debug-apk** (berisi `app-debug.apk`). Artefak disimpan 30 hari.
3. Di ponsel Android, buka file itu dan izinkan pemasangan dari sumber ini.

APK debug hanya untuk uji perangkat. APK ini tidak bisa diunggah ke Play Store.

## Membangun sendiri

Perlu Node 22, JDK 21, dan Android SDK (cara termudah: pasang Android Studio).

```bash
npm ci
npm run android:sync          # build web lalu salin ke android/
cd android && ./gradlew assembleDebug
# hasil: android/app/build/outputs/apk/debug/app-debug.apk
```

Untuk membuka proyek di Android Studio, jalankan `npx cap open android`.

Ikon peluncur dan layar pembuka dibuat dari `public/ikon/` dengan `npm run android:ikon` (perlu Python 3 dan Pillow). Jalankan perintah ini lagi bila ikon PWA berubah.

## Privasi dan keamanan di aplikasi

- **Tanpa izin apa pun, termasuk INTERNET.** Semua file ada di dalam APK, dan tidak ada yang dikirim. Tautan ke situs luar, nomor telepon, dan WhatsApp di halaman Bantuan dibuka oleh aplikasi lain di ponsel.
- **Cadangan otomatis dimatikan** (`allowBackup="false"` dan `data_extraction_rules.xml`), sehingga kemajuan tidak ikut tersimpan ke cloud atau dipindahkan ke ponsel lain.
- Kemajuan dan pengaturan tetap tersimpan di penyimpanan WebView, sama seperti di browser.
- Service worker tidak didaftarkan di aplikasi, karena semua file sudah ada di dalam APK.

## Perbedaan dengan versi web

- **Narasi suara:** WebView Android umumnya tidak menyediakan Web Speech API. Karena itu, tombol **Dengarkan** tidak tampil, dan halaman Pengaturan menjelaskannya. Bila narasi diperlukan di aplikasi, perlu plugin teks-ke-ucapan native; ini keputusan terpisah karena menambah dependensi.
- **Unduh .txt:** unduhan lewat tautan tidak didukung WebView. Ringkasan belajar, kode fasilitator, dan laporan fasilitator memakai tombol **Salin**.

## Menuju Play Store (belum dilakukan)

Bagian 14A dokumen konsep mensyaratkan hal-hal berikut sebelum distribusi toko:

- [ ] Akun Play Console dan pemiliknya.
- [ ] Kunci penandatanganan rilis (keystore). Simpan di luar repositori, misalnya sebagai secret GitHub, dan jangan di-commit.
- [ ] Kebijakan privasi yang dapat diakses publik. Teks halaman Privasi dapat menjadi dasarnya.
- [ ] Penilaian konten (IARC) dan formulir Keamanan Data. Jawabannya: tidak ada data yang dikumpulkan atau dibagikan.
- [ ] Kepatuhan untuk pengguna di bawah 18 tahun (kebijakan Families bila menargetkan anak).
- [ ] Uji di perangkat nyata (`uji/daftar-periksa-uji.md` bagian G dan I).
- [ ] Telaah ahli seluruh isi (`reviewedAt`).

`applicationId` adalah `id.marai.mainbarengraisa`, dan `versionName` mengikuti `package.json`. Ganti `applicationId` sebelum rilis pertama bila pemilik akun memakai domain lain, karena nilainya tidak bisa diubah setelah terbit.
