import type { CapacitorConfig } from '@capacitor/cli'

/**
 * Paket Android lewat Capacitor (Bagian 14A). Aplikasi memuat build web dari dist/ di dalam APK;
 * tidak ada server, analitik, atau plugin yang mengirim data. Router memakai hash, jadi semua
 * layar berjalan dari index.html.
 */
const config: CapacitorConfig = {
  appId: 'id.marai.mainbarengraisa',
  appName: 'MARAI',
  webDir: 'dist',
  android: {
    // Konten hanya dari APK; tidak memuat halaman campuran http.
    allowMixedContent: false,
    // Debugging WebView hanya untuk build debug.
    webContentsDebuggingEnabled: false,
  },
}

export default config
