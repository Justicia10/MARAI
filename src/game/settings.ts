/**
 * Pengaturan kenyamanan (Bagian 12: “Pengaturan audio/gerak, teks narasi”; Bagian 8: animasi
 * guncangan dapat dimatikan; CLAUDE.md › UI: hormati prefers-reduced-motion).
 * Fungsi murni. Pengaturan bukan data pribadi dan disimpan terpisah dari kemajuan.
 */
import { z } from 'zod'

export const SETTINGS_KEY = 'marai:settings:v1'

/** 'ikuti-perangkat' = gerak menyala kecuali perangkat meminta gerak dikurangi. */
export type MotionSetting = 'ikuti-perangkat' | 'nyala' | 'mati'

export interface Settings {
  motion: MotionSetting
}

export const DEFAULT_SETTINGS: Settings = { motion: 'ikuti-perangkat' }

const settingsSchema = z.strictObject({ motion: z.enum(['ikuti-perangkat', 'nyala', 'mati']) })

/** Membaca pengaturan tersimpan; nilai rusak atau tidak dikenal kembali ke bawaan. */
export function parseSettings(raw: string | null): Settings {
  if (!raw) return DEFAULT_SETTINGS
  try {
    const parsed = settingsSchema.safeParse(JSON.parse(raw))
    return parsed.success ? parsed.data : DEFAULT_SETTINGS
  } catch {
    return DEFAULT_SETTINGS
  }
}

export function serializeSettings(settings: Settings): string {
  return JSON.stringify(settingsSchema.parse(settings))
}

/** Apakah animasi (guncangan, kereta melambat) dijalankan. */
export function isMotionEnabled(settings: Settings, prefersReducedMotion: boolean): boolean {
  if (settings.motion === 'nyala') return true
  if (settings.motion === 'mati') return false
  return !prefersReducedMotion
}
