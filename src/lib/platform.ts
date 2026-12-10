/**
 * Deteksi aplikasi Android (Capacitor) tanpa mengimpor @capacitor/core ke bundel web.
 * Capacitor menyuntikkan window.Capacitor di WebView aplikasi.
 */
interface CapacitorGlobal {
  isNativePlatform?: () => boolean
}

export function isNativeApp(): boolean {
  try {
    const cap = (globalThis as { Capacitor?: CapacitorGlobal }).Capacitor
    return typeof cap?.isNativePlatform === 'function' && cap.isNativePlatform()
  } catch {
    return false
  }
}
