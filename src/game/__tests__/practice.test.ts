import { describe, expect, it } from 'vitest'
import { leaveHalteJeda } from '../halteJeda'
import { createPracticeRun, practiceSummary } from '../practice'
import { hasTicket } from '../progress'
import { stationPoints } from '../scoring'
import { newS1, play, r1, r2, r3, solve } from './fixtures'

function finishedJourney() {
  let s = play(newS1(), r1, ['keliru', 'benar', 'benar']) // 40
  s = solve(s, r2) // 100
  s = play(s, r3, ['benar', 'keliru', 'benar']) // 60
  return s
}

// Aturan 2 dan 7 · spesifikasi butir 12: latihan ulang tidak mengubah catatan perjalanan.
describe('Latihan ulang sukarela', () => {
  it('latihan tidak mengubah poin, tiket, maupun catatan percobaan pertama perjalanan', () => {
    const journey = finishedJourney()
    const snapshot = structuredClone(journey)
    let practice = createPracticeRun(journey)
    for (const item of [r1, r2, r3]) practice = solve(practice, item)
    expect(journey).toEqual(snapshot)
    expect(stationPoints(journey)).toBe(200)
    expect(hasTicket(journey)).toBe(true)
  })

  it('latihan dimulai dari rintangan pertama dengan catatan kosong', () => {
    const practice = createPracticeRun(finishedJourney())
    expect(practice.mode).toBe('practice')
    expect(practice.activeObstacleId).toBe('S1-R1')
    expect(practice.obstacles['S1-R1']!.firstAttempt).toEqual({ action: null, reason: null })
  })

  it('latihan tidak pernah memberi tiket', () => {
    let practice = createPracticeRun(finishedJourney())
    for (const item of [r1, r2, r3]) practice = solve(practice, item)
    expect(hasTicket(practice)).toBe(false)
  })

  it('Halte Jeda tetap muncul saat latihan', () => {
    const practice = play(createPracticeRun(finishedJourney()), r1, ['keliru', 'keliru'])
    expect(practice.halteJeda).toBe('S1-R1')
  })

  it('ringkasan latihan: jumlah rintangan benar pada percobaan pertama', () => {
    let p = createPracticeRun(finishedJourney())
    p = solve(p, r1)
    p = play(p, r2, ['keliru', 'keliru'])
    p = leaveHalteJeda(p, 'lewati')
    p = play(p, r2, ['benar', 'benar'])
    p = solve(p, r3)
    expect(practiceSummary(p)).toEqual({ firstTryCorrect: 2, total: 3, finished: true })
  })

  it('latihan tidak bisa dibuat dari latihan lain', () => {
    expect(() => createPracticeRun(createPracticeRun(finishedJourney()))).toThrow()
  })
})
