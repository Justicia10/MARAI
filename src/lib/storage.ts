/**
 * Pembungkus localStorage untuk kemajuan perjalanan dan pengaturan. Semua akses dibungkus try/catch:
 * penyimpanan bisa tidak tersedia (mode privat, kuota penuh, WebView tertentu).
 * Tidak ada data yang dikirim ke server.
 */
import { NEW_JOURNEY_CONFIRMATION, type JourneyState } from '@/game/journey'
import { STORAGE_KEY, parseStoredJourney, serializeJourney } from '@/game/persistence'
import { DEFAULT_SETTINGS, SETTINGS_KEY, parseSettings, serializeSettings, type Settings } from '@/game/settings'

/** Bagian Storage yang dipakai; memudahkan test tanpa localStorage asli. */
export type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

function defaultStorage(): KeyValueStorage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null
  } catch {
    return null
  }
}

/** Memuat kemajuan. null bila belum ada, rusak, atau penyimpanan tidak tersedia. */
export function loadJourney(storage: KeyValueStorage | null = defaultStorage()): JourneyState | null {
  if (!storage) return null
  try {
    return parseStoredJourney(storage.getItem(STORAGE_KEY))
  } catch {
    return null
  }
}

/** Menyimpan kemajuan. Mengembalikan false bila gagal (UI dapat memberi tahu dengan lembut). */
export function saveJourney(journey: JourneyState, storage: KeyValueStorage | null = defaultStorage()): boolean {
  if (!storage) return false
  try {
    storage.setItem(STORAGE_KEY, serializeJourney(journey))
    return true
  } catch {
    return false
  }
}

/** Menghapus kemajuan; hanya setelah konfirmasi “Ya, mulai baru” (aturan 11). */
export function clearJourney(confirmation: string, storage: KeyValueStorage | null = defaultStorage()): boolean {
  if (confirmation !== NEW_JOURNEY_CONFIRMATION) throw new Error('Menghapus kemajuan memerlukan konfirmasi')
  if (!storage) return false
  try {
    storage.removeItem(STORAGE_KEY)
    return true
  } catch {
    return false
  }
}

/** Pengaturan kenyamanan (gerak). Bukan data pribadi; kunci terpisah dari kemajuan. */
export function loadSettings(storage: KeyValueStorage | null = defaultStorage()): Settings {
  if (!storage) return DEFAULT_SETTINGS
  try {
    return parseSettings(storage.getItem(SETTINGS_KEY))
  } catch {
    return DEFAULT_SETTINGS
  }
}

export function saveSettings(settings: Settings, storage: KeyValueStorage | null = defaultStorage()): boolean {
  if (!storage) return false
  try {
    storage.setItem(SETTINGS_KEY, serializeSettings(settings))
    return true
  } catch {
    return false
  }
}
