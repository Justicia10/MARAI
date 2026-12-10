import { describe, expect, it } from 'vitest'
import { leaveHalteJeda } from '../halteJeda'
import { MAX_POINTS_BY_STATION, MAX_TOTAL_POINTS, obstaclePoints, stationPoints } from '../scoring'
import { newS1, play, r1, r2, r3, solve } from './fixtures'

const pts = (s: ReturnType<typeof newS1>, id: string) => obstaclePoints(s.obstacles[id]!.firstAttempt)

// Aturan 1: tindakan 60 + alasan 40, hanya dari pengiriman pertama tiap tahap.
describe('Aturan 1 — poin per rintangan', () => {
  it('100 bila tindakan dan alasan benar sejak pengiriman pertama', () => {
    expect(pts(solve(newS1(), r1), 'S1-R1')).toBe(100)
  })

  it('60 bila tindakan benar dan alasan keliru lalu diperbaiki', () => {
    expect(pts(play(newS1(), r1, ['benar', 'keliru', 'benar']), 'S1-R1')).toBe(60)
  })

  it('40 bila tindakan keliru lalu diperbaiki dan alasan benar', () => {
    expect(pts(play(newS1(), r1, ['keliru', 'benar', 'benar']), 'S1-R1')).toBe(40)
  })

  it('0 bila kedua tahap keliru pada pengiriman pertama; perbaikan tidak menambah poin', () => {
    expect(pts(play(newS1(), r1, ['keliru', 'benar', 'keliru', 'benar']), 'S1-R1')).toBe(0)
  })

  it('poin alasan tetap dihitung dari pengiriman pertama tahap alasan, meski tindakan memicu Halte Jeda', () => {
    let s = play(newS1(), r1, ['keliru', 'keliru'])
    s = leaveHalteJeda(s, 'lewati')
    s = play(s, r1, ['benar', 'benar'])
    expect(pts(s, 'S1-R1')).toBe(40)
  })

  it('tahap yang belum dikirim bernilai 0', () => {
    expect(obstaclePoints({ action: null, reason: null })).toBe(0)
    expect(obstaclePoints({ action: true, reason: null })).toBe(60)
  })

  it('maksimum 300/300/300/400 dan total 1.300', () => {
    expect(MAX_POINTS_BY_STATION).toEqual({ 1: 300, 2: 300, 3: 300, 4: 400 })
    expect(MAX_TOTAL_POINTS).toBe(1300)
  })

  it('Stasiun 1 yang dimainkan sempurna menghasilkan tepat 300', () => {
    let s = newS1()
    for (const item of [r1, r2, r3]) s = solve(s, item)
    expect(stationPoints(s)).toBe(300)
  })
})
