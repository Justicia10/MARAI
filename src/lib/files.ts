/** Ekspor teks di perangkat: unduh sebagai file (browser) atau salin (semua platform). Tanpa server. */
import { isNativeApp } from '@/lib/platform'

/** WebView aplikasi Android tidak mendukung unduhan lewat tautan; gunakan salin. */
export function canDownload(): boolean {
  return !isNativeApp() && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function'
}

export function downloadText(filename: string, text: string): boolean {
  try {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    return true
  } catch {
    return false
  }
}

export async function copyText(text: string): Promise<boolean> {
  try {
    if (!navigator.clipboard?.writeText) return false
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}
