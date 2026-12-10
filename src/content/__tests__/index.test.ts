import { describe, expect, it } from 'vitest'
import { characters, fillCharacterNames, getPlayableObstacle, helpContacts, stations, uiText } from '../index'

const s1 = stations[0]!

describe('konten', () => {
  it('varian ringan S1-R2 memakai ID yang sama serta nilai dan kartu Halte Jeda bersama', () => {
    const r2 = s1.obstacles[1]!
    const ringan = getPlayableObstacle(r2, 'ringan')
    expect(ringan.id).toBe('S1-R2')
    expect(ringan.variant).toBe('ringan')
    expect(ringan.case).not.toBe(r2.case)
    expect(ringan.values).toEqual(r2.values)
    expect(ringan.halteCard).toEqual(r2.halteCard)
    expect(ringan.sources).toEqual(r2.sources)
  })

  it('rintangan tanpa varian ringan menolak permintaan varian ringan', () => {
    expect(() => getPlayableObstacle(s1.obstacles[0]!, 'ringan')).toThrow()
  })

  it('token nama karakter diganti dari characters.json', () => {
    expect(fillCharacterNames('{namaP} dan {namaL}')).toBe(`${characters.namaP} dan ${characters.namaL}`)
  })

  it('kontak bantuan untuk laki-laki dewasa tidak memuat layanan khusus perempuan dan anak', () => {
    const forAll = helpContacts.filter((c) => c.audience === 'semua').map((c) => c.name)
    expect(forAll).toEqual(['Healing119 (Kemenkes)', 'Puskesmas terdekat', 'Darurat'])
  })

  it('teks UI tersedia untuk Halte Jeda', () => {
    expect(uiText['halte.skip']).toBe('Lewati')
  })
})

describe('places.json', () => {
  it('memuat empat stasiun berurutan dan Stasiun Harapan fiktif', async () => {
    const { places } = await import('../index')
    expect(places.stations.map((s) => s.city)).toEqual(['Garut', 'Bandung', 'Cianjur', 'Sukabumi'])
    expect(places.harapan.fictional).toBe(true)
  })

  it('setiap jalur punya satu tempat ikonik dengan teks alternatif berbahasa Indonesia', async () => {
    const { places } = await import('../index')
    for (const s of places.stations) expect(s.iconicPlace.alt).toMatch(/^Ilustrasi .+ di /)
  })
})
