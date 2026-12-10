import { describe, expect, it } from 'vitest'
import { NEW_JOURNEY_CONFIRMATION, departToNext } from '../journey'
import { STORAGE_KEY, parseStoredJourney, serializeJourney } from '../persistence'
import { createPracticeRun } from '../practice'
import { clearJourney, loadJourney, saveJourney, type KeyValueStorage } from '../../lib/storage'
import { newJourney, withStation1Done } from './journeyFixtures'

function memoryStorage(): KeyValueStorage & { data: Map<string, string> } {
  const data = new Map<string, string>()
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  }
}

const brokenStorage: KeyValueStorage = {
  getItem: () => {
    throw new Error('SecurityError')
  },
  setItem: () => {
    throw new Error('QuotaExceededError')
  },
  removeItem: () => {
    throw new Error('SecurityError')
  },
}

// Aturan 11: jeda/lanjut mempertahankan kemajuan.
describe('Aturan 11 — simpan dan lanjutkan', () => {
  it('kemajuan yang disimpan dapat dimuat kembali utuh', () => {
    const storage = memoryStorage()
    const j = departToNext(withStation1Done())
    expect(saveJourney(j, storage)).toBe(true)
    expect(loadJourney(storage)).toEqual(j)
  })

  it('memakai kunci berversi marai:progress:v1', () => {
    const storage = memoryStorage()
    saveJourney(newJourney(), storage)
    expect([...storage.data.keys()]).toEqual([STORAGE_KEY])
    expect(STORAGE_KEY).toBe('marai:progress:v1')
  })

  it('belum ada data, data rusak, atau versi tak dikenal → null, bukan galat', () => {
    expect(loadJourney(memoryStorage())).toBeNull()
    expect(parseStoredJourney('{bukan json')).toBeNull()
    expect(parseStoredJourney('null')).toBeNull()
    expect(parseStoredJourney(JSON.stringify({ ...newJourney(), schemaVersion: 99 }))).toBeNull()
    expect(parseStoredJourney(JSON.stringify({ ...newJourney(), schemaVersion: 0 }))).toBeNull()
  })

  it('penyimpanan yang tidak tersedia tidak membuat aplikasi gagal', () => {
    expect(loadJourney(brokenStorage)).toBeNull()
    expect(saveJourney(newJourney(), brokenStorage)).toBe(false)
    expect(loadJourney(null)).toBeNull()
  })

  it('menghapus kemajuan wajib membawa konfirmasi', () => {
    const storage = memoryStorage()
    saveJourney(newJourney(), storage)
    expect(() => clearJourney('', storage)).toThrow(/konfirmasi/)
    expect(storage.data.size).toBe(1)
    expect(clearJourney(NEW_JOURNEY_CONFIRMATION, storage)).toBe(true)
    expect(storage.data.size).toBe(0)
  })
})

// CLAUDE.md › Privasi: hanya field yang diizinkan yang tersimpan.
describe('Privasi penyimpanan', () => {
  it('state dengan field tambahan (mis. refleksi) ditolak, bukan ikut tersimpan', () => {
    const j = { ...newJourney(), reflection: 'isi refleksi pribadi' }
    expect(() => serializeJourney(j)).toThrow()
    expect(saveJourney(j, memoryStorage())).toBe(false)
  })

  it('data tersimpan dengan field tambahan ditolak saat dimuat', () => {
    const raw = JSON.stringify({ ...newJourney(), reflection: 'x' })
    expect(parseStoredJourney(raw)).toBeNull()
  })

  it('latihan ulang tidak dapat disimpan sebagai kemajuan stasiun', () => {
    const j = withStation1Done()
    const practice = createPracticeRun(j.stations['1']!)
    expect(() => serializeJourney({ ...j, stations: { '1': practice } })).toThrow()
  })

  it('teks yang disimpan tidak memuat isi soal, hanya ID dan pilihan', () => {
    const raw = serializeJourney(withStation1Done())
    expect(raw).not.toMatch(/kuliah|alkohol|foto/i)
  })
})
