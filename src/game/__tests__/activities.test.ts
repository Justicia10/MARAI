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

  it('aktivitas interaktif hanya untuk rintangan yang kuncinya ada di dokumen', () => {
    const withActivity = stations.flatMap((s) => s.obstacles).filter((o) => o.activity)
    expect(withActivity.map((o) => o.id)).toEqual(['S2-R2', 'S3-R1', 'S3-R3', 'S4-R1'])
  })
})
