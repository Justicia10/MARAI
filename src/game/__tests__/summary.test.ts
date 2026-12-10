import { describe, expect, it } from 'vitest'
import { createPracticeRun } from '../practice'
import { obstacleNeedsReread, stationSummary, totalStars } from '../summary'
import { newS1, play, r1, r2, r3, solve } from './fixtures'

// Aturan 10: rintangan dengan poin < 100 ditandai “layak dibaca ulang”.
describe('Aturan 10 — ringkasan stasiun', () => {
  it('menandai rintangan dengan poin < 100', () => {
    let s = solve(newS1(), r1) // 100
    s = play(s, r2, ['benar', 'keliru', 'benar']) // 60
    s = play(s, r3, ['keliru', 'benar', 'benar']) // 40
    const sum = stationSummary(s)
    expect(sum.reread).toEqual(['S1-R2', 'S1-R3'])
    expect(sum.allClear).toBe(false)
    expect(sum.points).toBe(200)
    expect(sum.maxPoints).toBe(300)
    expect(sum.ticket).toBe(true)
  })

  it('semua tepat sejak percobaan pertama: tidak ada yang layak dibaca ulang', () => {
    let s = newS1()
    for (const item of [r1, r2, r3]) s = solve(s, item)
    expect(stationSummary(s)).toMatchObject({ reread: [], allClear: true, stars: 3, points: 300 })
  })

  it('batasnya tepat di 100', () => {
    expect(obstacleNeedsReread(100)).toBe(false)
    expect(obstacleNeedsReread(60)).toBe(true)
    expect(obstacleNeedsReread(0)).toBe(true)
  })

  it('bintang: satu per rintangan selesai, berapa pun poinnya', () => {
    let s = play(newS1(), r1, ['keliru', 'benar', 'keliru', 'benar'])
    expect(stationSummary(s).stars).toBe(1)
    s = solve(s, r2)
    expect(totalStars([s])).toBe(2)
  })

  it('ringkasan latihan tidak menampilkan tiket', () => {
    let s = newS1()
    for (const item of [r1, r2, r3]) s = solve(s, item)
    let p = createPracticeRun(s)
    for (const item of [r1, r2, r3]) p = solve(p, item)
    expect(stationSummary(p).ticket).toBe(false)
  })
})
