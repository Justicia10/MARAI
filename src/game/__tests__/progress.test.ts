import { describe, expect, it } from 'vitest'
import { currentStage, hasTicket, submitAnswer } from '../progress'
import { stationPoints } from '../scoring'
import { newS1, play, r1, r2, r2Ringan, r3, rightChoice, solve, wrongChoice } from './fixtures'

// Aturan 2: catatan percobaan pertama bersifat tetap.
describe('Aturan 2 — catatan percobaan pertama tetap', () => {
  it('pengiriman berikutnya tidak mengubah catatan pengiriman pertama', () => {
    const s = play(newS1(), r1, ['keliru', 'benar'])
    expect(s.obstacles['S1-R1']!.firstAttempt).toEqual({ action: false, reason: null })
  })

  it('hanya pengiriman pertama tiap tahap yang ditandai firstSubmission', () => {
    const a = submitAnswer(newS1(), r1, wrongChoice(newS1(), r1))
    expect(a.firstSubmission).toBe(true)
    const b = submitAnswer(a.state, r1, rightChoice(a.state, r1))
    expect(b.firstSubmission).toBe(false)
    const c = submitAnswer(b.state, r1, rightChoice(b.state, r1))
    expect(c.part).toBe('reason')
    expect(c.firstSubmission).toBe(true)
  })
})

// Aturan 3: rintangan selesai setelah tindakan dan alasan benar; tiket tanpa skor minimum.
describe('Aturan 3 — rintangan selesai dan tiket', () => {
  it('rintangan belum selesai bila baru tindakan yang benar', () => {
    const s = play(newS1(), r1, ['benar'])
    expect(s.obstacles['S1-R1']!.completed).toBe(false)
    expect(s.activeObstacleId).toBe('S1-R1')
  })

  it('rintangan selesai setelah alasan benar dan posisi pindah ke rintangan berikutnya', () => {
    const s0 = play(newS1(), r1, ['benar'])
    const res = submitAnswer(s0, r1, rightChoice(s0, r1))
    expect(res.obstacleCompleted).toBe(true)
    expect(res.state.obstacles['S1-R1']!.completed).toBe(true)
    expect(res.state.activeObstacleId).toBe('S1-R2')
  })

  it('tiket diberikan setelah semua rintangan selesai meskipun poin 0', () => {
    let s = newS1()
    for (const item of [r1, r2, r3]) s = play(s, item, ['keliru', 'benar', 'keliru', 'benar'])
    expect(stationPoints(s)).toBe(0)
    expect(hasTicket(s)).toBe(true)
    expect(s.activeObstacleId).toBeNull()
  })

  it('tiket belum diberikan selama masih ada rintangan yang belum selesai', () => {
    expect(hasTicket(solve(solve(newS1(), r1), r2))).toBe(false)
  })
})

// Spesifikasi butir 4: tahap tindakan lalu alasan; opsi keliru dinonaktifkan.
describe('Tahap tindakan → alasan (spesifikasi butir 4)', () => {
  it('pengiriman pertama selalu dinilai sebagai tahap tindakan', () => {
    const res = submitAnswer(newS1(), r1, r1.answerKey)
    expect(res.part).toBe('action')
    expect(currentStage(res.state.obstacles['S1-R1']!)).toBe('reason')
  })

  it('pilihan alasan tidak diterima selama tindakan belum benar', () => {
    expect(() => submitAnswer(newS1(), r1, r1.reasonKey)).toThrow(/tidak ada pada tahap action/)
  })

  it('opsi keliru ditandai sudah dicoba dan tidak dapat dikirim lagi', () => {
    const wrong = wrongChoice(newS1(), r1)
    const s = submitAnswer(newS1(), r1, wrong).state
    expect(s.obstacles['S1-R1']!.triedActions).toEqual([wrong])
    expect(() => submitAnswer(s, r1, wrong)).toThrow(/sudah dicoba/)
  })

  it('alasan yang keliru dicatat terpisah dari tindakan yang keliru', () => {
    const s = play(newS1(), r1, ['keliru', 'benar', 'keliru'])
    expect(s.obstacles['S1-R1']!.triedActions).toHaveLength(1)
    expect(s.obstacles['S1-R1']!.triedReasons).toHaveLength(1)
  })
})

// Spesifikasi butir 2: varian ringan.
describe('Varian ringan (spesifikasi butir 2)', () => {
  it('varian ringan memakai ID rintangan yang sama dan dinilai dengan kuncinya sendiri', () => {
    let s = solve(newS1(), r1)
    s = solve(s, r2Ringan)
    expect(s.obstacles['S1-R2']!.variant).toBe('ringan')
    expect(s.obstacles['S1-R2']!.completed).toBe(true)
    expect(stationPoints(s)).toBe(200)
  })

  it('varian terkunci setelah pengiriman pertama', () => {
    let s = solve(newS1(), r1)
    s = play(s, r2Ringan, ['keliru'])
    expect(() => submitAnswer(s, r2, rightChoice(s, r2))).toThrow(/terkunci/)
  })

  it('satu rintangan hanya punya satu catatan poin, dari varian yang dimainkan', () => {
    let s = solve(newS1(), r1)
    s = play(s, r2Ringan, ['benar', 'keliru', 'benar'])
    expect(s.obstacles['S1-R2']!.firstAttempt).toEqual({ action: true, reason: false })
  })
})

describe('Penjagaan masukan', () => {
  it('menolak jawaban untuk rintangan yang bukan rintangan aktif', () => {
    expect(() => submitAnswer(newS1(), r2, r2.answerKey)).toThrow(/bukan rintangan aktif/)
  })

  it('menolak pilihan yang tidak ada pada soal', () => {
    expect(() => submitAnswer(newS1(), r1, 'Z')).toThrow(/tidak ada/)
  })
})
