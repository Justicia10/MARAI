import { describe, expect, it } from 'vitest'
import { stations } from '../../content'
import { checkHighlight, displayOrder, isSequenceCorrect } from '../activities'

describe('Aktivitas pendukung (tidak dinilai)', () => {
  it('susun urutan: tepat hanya bila urutan sama dan lengkap', () => {
    expect(isSequenceCorrect(['a', 'b', 'c'], ['a', 'b', 'c'])).toBe(true)
    expect(isSequenceCorrect(['a', 'b', 'c'], ['b', 'a', 'c'])).toBe(false)
    expect(isSequenceCorrect(['a', 'b', 'c'], ['a', 'b'])).toBe(false)
  })

  it('urutan tampilan tidak pernah sama dengan urutan benar', () => {
    for (const n of [2, 3, 4, 5]) {
      const steps = Array.from({ length: n }, (_, i) => String(i))
      const shown = displayOrder(steps)
      expect([...shown].sort()).toEqual(steps)
      expect(isSequenceCorrect(steps, shown)).toBe(false)
    }
  })

  it('sorot: tepat hanya bila semua bagian bermasalah dipilih tanpa tambahan', () => {
    expect(checkHighlight(['b', 'c'], ['c', 'b']).correct).toBe(true)
    expect(checkHighlight(['b', 'c'], ['b'])).toEqual({ correct: false, missed: ['c'], extra: [] })
    expect(checkHighlight(['b', 'c'], ['a', 'b', 'c'])).toEqual({ correct: false, missed: [], extra: ['a'] })
  })

  it('setiap rintangan yang punya deskripsi aktivitas pendukung juga punya versi interaktifnya', () => {
    const all = stations.flatMap((s) => s.obstacles)
    const described = all.filter((o) => o.supportActivity).map((o) => o.id)
    expect(all.filter((o) => o.activity).map((o) => o.id)).toEqual(described)
    expect(described).toEqual(['S1-R1', 'S2-R2', 'S3-R1', 'S3-R2', 'S3-R3', 'S4-R1'])
  })

  it('S3-R3 punya dua aktivitas: rencana anggaran (berkunci) lalu pembagian tugas (tanpa kunci tunggal)', () => {
    const o = stations[2]!.obstacles.find((x) => x.id === 'S3-R3')!
    const list = Array.isArray(o.activity) ? o.activity : [o.activity!]
    expect(list.map((a) => a.type)).toEqual(['choice', 'choice'])
    expect(list[0]!.type === 'choice' && list[0]!.key).toBeTruthy()
    expect(list[1]!.type === 'choice' && list[1]!.key).toBeUndefined()
  })
})
