import { describe, expect, it } from 'vitest'
import { leaveHalteJeda } from '../halteJeda'
import { currentStage, submitAnswer } from '../progress'
import { stationPoints } from '../scoring'
import type { StationProgress } from '../types'
import { newS1, play, r1, r2, r3, rightChoice, solve, wrongChoice } from './fixtures'

/** R1 dan R2 selesai sempurna; di R3 tindakan benar, lalu dua alasan keliru → Halte Jeda di tahap alasan. */
function stationAtHalteOnR3(): StationProgress {
  const s = solve(solve(newS1(), r1), r2)
  return play(s, r3, ['benar', 'keliru', 'keliru'])
}

// Aturan 4: dua pengiriman keliru berturut-turut pada rintangan yang sama → Halte Jeda.
describe('Aturan 4 — Halte Jeda', () => {
  it('satu pengiriman keliru tidak memunculkan Halte Jeda', () => {
    const res = submitAnswer(newS1(), r1, wrongChoice(newS1(), r1))
    expect(res.halteJeda).toBe(false)
    expect(res.state.halteJeda).toBeNull()
  })

  it('dua tindakan keliru berturut-turut memunculkan Halte Jeda', () => {
    const s = play(newS1(), r1, ['keliru', 'keliru'])
    expect(s.halteJeda).toBe('S1-R1')
    expect(s.obstacles['S1-R1']!.halteJedaCount).toBe(1)
  })

  it('dua alasan keliru berturut-turut juga memunculkan Halte Jeda', () => {
    expect(stationAtHalteOnR3().halteJeda).toBe('S1-R3')
  })

  it('pengiriman benar mereset hitungan: keliru, benar, keliru tidak memunculkan Halte Jeda', () => {
    const s = play(newS1(), r1, ['keliru', 'benar', 'keliru'])
    expect(s.halteJeda).toBeNull()
    expect(s.obstacles['S1-R1']!.consecutiveWrong).toBe(1)
  })

  it('hitungan tidak terbawa ke rintangan berikutnya', () => {
    let s = play(newS1(), r1, ['benar', 'keliru', 'benar'])
    s = play(s, r2, ['keliru'])
    expect(s.halteJeda).toBeNull()
    expect(s.obstacles['S1-R2']!.consecutiveWrong).toBe(1)
  })

  it('selama Halte Jeda tampil, jawaban tidak dapat dikirim', () => {
    const s = stationAtHalteOnR3()
    expect(() => submitAnswer(s, r3, r3.reasonKey)).toThrow(/Halte Jeda/)
  })

  it('setelah Halte Jeda pemain kembali ke tahap yang sama di rintangan aktif, bukan ke awal stasiun', () => {
    const s = leaveHalteJeda(stationAtHalteOnR3(), 'coba-lagi')
    expect(s.activeObstacleId).toBe('S1-R3')
    expect(currentStage(s.obstacles['S1-R3']!)).toBe('reason')
    expect(s.obstacles['S1-R1']!.completed).toBe(true)
    expect(s.obstacles['S1-R2']!.completed).toBe(true)
    expect(stationPoints(s)).toBe(260)
  })

  it('opsi yang sudah dicoba tetap nonaktif setelah Halte Jeda', () => {
    const before = stationAtHalteOnR3()
    const tried = before.obstacles['S1-R3']!.triedReasons
    const s = leaveHalteJeda(before, 'lewati')
    expect(s.obstacles['S1-R3']!.triedReasons).toEqual(tried)
    expect(() => submitAnswer(s, r3, tried[0]!)).toThrow(/sudah dicoba/)
  })

  it('hitungan direset setelah Halte Jeda: satu keliru lagi tidak langsung memunculkannya', () => {
    let s = play(newS1(), r1, ['keliru', 'keliru'])
    s = leaveHalteJeda(s, 'coba-lagi')
    expect(s.obstacles['S1-R1']!.consecutiveWrong).toBe(0)
    const res = submitAnswer(s, r1, wrongChoice(s, r1))
    expect(res.halteJeda).toBe(false)
  })

  it('tidak ada batas percobaan total: rintangan tetap bisa diselesaikan setelah semua opsi keliru dicoba', () => {
    let s = play(newS1(), r1, ['keliru', 'keliru'])
    s = leaveHalteJeda(s, 'lewati')
    s = play(s, r1, ['keliru', 'benar', 'keliru', 'keliru'])
    s = leaveHalteJeda(s, 'coba-lagi')
    s = play(s, r1, ['benar'])
    expect(s.obstacles['S1-R1']!.completed).toBe(true)
    expect(s.obstacles['S1-R1']!.halteJedaCount).toBe(2)
    expect(s.activeObstacleId).toBe('S1-R2')
  })

  it('menolak meninggalkan Halte Jeda bila tidak sedang tampil', () => {
    expect(() => leaveHalteJeda(newS1(), 'lewati')).toThrow(/Tidak ada Halte Jeda/)
  })
})

// Aturan 5: Lewati tidak mengubah poin, status, maupun posisi.
describe('Aturan 5 — Lewati Halte Jeda', () => {
  it('Lewati tidak mengubah poin, status, catatan percobaan pertama, maupun posisi', () => {
    const before = stationAtHalteOnR3()
    const after = leaveHalteJeda(before, 'lewati')
    expect(stationPoints(after)).toBe(stationPoints(before))
    expect(after.activeObstacleId).toBe(before.activeObstacleId)
    for (const id of before.obstacleOrder) {
      const { consecutiveWrong: _cb, ...b } = before.obstacles[id]!
      const { consecutiveWrong: _ca, ...a } = after.obstacles[id]!
      expect(a).toEqual(b)
    }
  })

  it('Lewati mereset hitungan keliru dan Halte Jeda tetap dihitung sudah muncul (spesifikasi butir 7)', () => {
    const after = leaveHalteJeda(stationAtHalteOnR3(), 'lewati')
    expect(after.obstacles['S1-R3']!.consecutiveWrong).toBe(0)
    expect(after.obstacles['S1-R3']!.halteJedaCount).toBe(1)
  })

  it('Lewati dan Coba lagi menghasilkan state yang sama', () => {
    const before = stationAtHalteOnR3()
    expect(leaveHalteJeda(before, 'lewati')).toEqual(leaveHalteJeda(before, 'coba-lagi'))
  })

  it('tidak memutasi state sebelumnya', () => {
    const before = stationAtHalteOnR3()
    const snapshot = structuredClone(before)
    leaveHalteJeda(before, 'lewati')
    expect(before).toEqual(snapshot)
  })

  it('setelah Lewati, jawaban yang benar tetap menyelesaikan rintangan', () => {
    const s = leaveHalteJeda(stationAtHalteOnR3(), 'lewati')
    const res = submitAnswer(s, r3, rightChoice(s, r3))
    expect(res.obstacleCompleted).toBe(true)
  })
})
