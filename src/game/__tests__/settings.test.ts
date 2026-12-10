import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS, SETTINGS_KEY, isMotionEnabled, parseSettings, serializeSettings } from '../settings'
import { STORAGE_KEY } from '../persistence'

describe('Pengaturan gerak (Bagian 8, 12, 13)', () => {
  it('bawaan mengikuti prefers-reduced-motion', () => {
    expect(DEFAULT_SETTINGS.motion).toBe('ikuti-perangkat')
    expect(isMotionEnabled(DEFAULT_SETTINGS, false)).toBe(true)
    expect(isMotionEnabled(DEFAULT_SETTINGS, true)).toBe(false)
  })

  it('pilihan pemain berlaku di atas pengaturan perangkat', () => {
    expect(isMotionEnabled({ motion: 'mati' }, false)).toBe(false)
    expect(isMotionEnabled({ motion: 'nyala' }, true)).toBe(true)
  })

  it('nilai rusak atau tidak dikenal kembali ke bawaan', () => {
    expect(parseSettings(null)).toEqual(DEFAULT_SETTINGS)
    expect(parseSettings('{rusak')).toEqual(DEFAULT_SETTINGS)
    expect(parseSettings('{"motion":"kencang"}')).toEqual(DEFAULT_SETTINGS)
    expect(parseSettings('{"motion":"mati","nama":"x"}')).toEqual(DEFAULT_SETTINGS)
    expect(parseSettings(serializeSettings({ motion: 'mati' }))).toEqual({ motion: 'mati' })
  })

  it('disimpan dengan kunci terpisah dari kemajuan', () => {
    expect(SETTINGS_KEY).not.toBe(STORAGE_KEY)
    expect(serializeSettings({ motion: 'nyala' })).toBe('{"motion":"nyala"}')
  })
})
