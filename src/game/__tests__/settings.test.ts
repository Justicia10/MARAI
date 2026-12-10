import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS, SETTINGS_KEY, isMotionEnabled, narrationRate, parseSettings, serializeSettings } from '../settings'
import { STORAGE_KEY } from '../persistence'

describe('Pengaturan gerak (Bagian 8, 12, 13)', () => {
  it('bawaan mengikuti prefers-reduced-motion', () => {
    expect(DEFAULT_SETTINGS.motion).toBe('ikuti-perangkat')
    expect(isMotionEnabled(DEFAULT_SETTINGS, false)).toBe(true)
    expect(isMotionEnabled(DEFAULT_SETTINGS, true)).toBe(false)
  })

  it('pilihan pemain berlaku di atas pengaturan perangkat', () => {
    expect(isMotionEnabled({ ...DEFAULT_SETTINGS, motion: 'mati' }, false)).toBe(false)
    expect(isMotionEnabled({ ...DEFAULT_SETTINGS, motion: 'nyala' }, true)).toBe(true)
  })

  it('nilai rusak atau tidak dikenal kembali ke bawaan', () => {
    expect(parseSettings(null)).toEqual(DEFAULT_SETTINGS)
    expect(parseSettings('{rusak')).toEqual(DEFAULT_SETTINGS)
    expect(parseSettings('{"motion":"kencang"}')).toEqual(DEFAULT_SETTINGS)
    expect(parseSettings('{"motion":"mati","nama":"x"}')).toEqual(DEFAULT_SETTINGS)
    expect(parseSettings(serializeSettings({ motion: 'mati', narration: 'lambat' }))).toEqual({ motion: 'mati', narration: 'lambat' })
  })

  it('disimpan dengan kunci terpisah dari kemajuan', () => {
    expect(SETTINGS_KEY).not.toBe(STORAGE_KEY)
    expect(serializeSettings({ motion: 'nyala', narration: 'normal' })).toBe('{"motion":"nyala","narration":"normal"}')
  })
})

describe('Narasi suara opsional (Bagian 10 dan 12)', () => {
  it('bawaan: tombol Dengarkan tersedia dengan kecepatan normal', () => {
    expect(DEFAULT_SETTINGS.narration).toBe('normal')
    expect(narrationRate(DEFAULT_SETTINGS)).toBe(1)
  })

  it('kecepatan lambat, atau mati (tombol disembunyikan)', () => {
    expect(narrationRate({ ...DEFAULT_SETTINGS, narration: 'lambat' })).toBeLessThan(1)
    expect(narrationRate({ ...DEFAULT_SETTINGS, narration: 'mati' })).toBeNull()
  })

  it('simpanan lama tanpa pengaturan narasi tetap terbaca', () => {
    expect(parseSettings('{"motion":"mati"}')).toEqual({ motion: 'mati', narration: 'normal' })
  })
})
