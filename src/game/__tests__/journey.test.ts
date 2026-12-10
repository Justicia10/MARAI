import { describe, expect, it } from 'vitest'
import { scoreEvaluation } from '../evaluation'
import { stationSummary } from '../summary'
import {
  NEW_JOURNEY_CONFIRMATION,
  answerCekAwal,
  currentStoryEvent,
  departToNext,
  earnedTickets,
  enterStation,
  getStation,
  isHarapanUnlocked,
  isStationUnlocked,
  leaveHalteJedaInJourney,
  resolveStoryEvent,
  startNewJourney,
  submitInJourney,
  visitStation,
  type JourneyState,
} from '../journey'
import { createPracticeRun } from '../practice'
import { afterStoryEvent } from '../storyEvents'
import { createStationProgress, obstacleProgressCount } from '../progress'
import { cekAwalItems, contentConfig } from '../../content'
import { r1, r2, r3, solve } from './fixtures'
import { S1_IDS, answer, newJourney, withCekAwalDone, withStation1Done } from './journeyFixtures'

/** Menambahkan stasiun 2–4 yang sudah bertiket langsung ke state (konten Stasiun 2–4 belum ada). */
function withFourTickets(): JourneyState {
  let j = withStation1Done()
  for (const n of [2, 3, 4] as const) {
    const ids = Array.from({ length: n === 4 ? 4 : 3 }, (_, i) => `S${n}-R${i + 1}`)
    let st = createStationProgress(n, ids)
    for (const id of ids) {
      st = { ...st, obstacles: { ...st.obstacles, [id]: { ...st.obstacles[id]!, completed: true, actionSolved: true, reasonSolved: true } } }
    }
    j = { ...j, stations: { ...j.stations, [`${n}`]: { ...st, activeObstacleId: null } } }
  }
  return j
}

const S2_IDS = ['S2-R1', 'S2-R2', 'S2-R3']

describe('Kunci stasiun (Bagian 9)', () => {
  it('Stasiun 1 terkunci sampai Cek Awal selesai', () => {
    const j = newJourney()
    expect(isStationUnlocked(j, 1)).toBe(false)
    expect(() => enterStation(j, 1, S1_IDS)).toThrow(/terkunci/)
    expect(isStationUnlocked(withCekAwalDone(), 1)).toBe(true)
  })

  it('Stasiun 2 terbuka setelah tiket Stasiun 1', () => {
    let j = enterStation(withCekAwalDone(), 1, S1_IDS)
    j = answer(j, r1, ['benar', 'benar'])
    expect(isStationUnlocked(j, 2)).toBe(false)
    expect(isStationUnlocked(withStation1Done(), 2)).toBe(true)
    expect(earnedTickets(withStation1Done())).toEqual([1])
  })

  it('masuk kembali ke stasiun yang sudah dimulai tidak mengubah kemajuannya', () => {
    const done = withStation1Done()
    const again = enterStation(done, 1, S1_IDS)
    expect(again.stations['1']).toBe(done.stations['1'])
  })
})

// Aturan 8.
describe('Aturan 8 — Stasiun Harapan', () => {
  it('terkunci dengan kurang dari empat tiket', () => {
    expect(isHarapanUnlocked(withStation1Done())).toBe(false)
    const three = withFourTickets()
    expect(isHarapanUnlocked({ ...three, stations: { ...three.stations, '4': undefined } })).toBe(false)
  })

  it('terbuka setelah empat tiket, dan kereta dapat berangkat dari Stasiun 4 ke Harapan', () => {
    const j = { ...withFourTickets(), position: 4 as const }
    expect(isHarapanUnlocked(j)).toBe(true)
    expect(departToNext(j).position).toBe('harapan')
  })

  it('tidak bisa berangkat dari stasiun yang tiketnya belum didapat', () => {
    const j = enterStation(withCekAwalDone(), 1, S1_IDS)
    expect(() => departToNext(j)).toThrow(/Tiket/)
  })
})

// Aturan 6: peristiwa cerita tidak pernah dipicu jawaban.
describe('Aturan 6 — peristiwa cerita', () => {
  it('jawaban apa pun, termasuk keliru dan Halte Jeda, tidak memicu peristiwa cerita', () => {
    let j = enterStation(withCekAwalDone(), 1, S1_IDS)
    j = answer(j, r1, ['keliru', 'keliru'])
    j = leaveHalteJedaInJourney(j, 'lewati')
    j = answer(j, r1, ['benar', 'keliru', 'keliru'])
    j = leaveHalteJedaInJourney(j, 'coba-lagi')
    j = answer(j, r1, ['benar'])
    for (const item of [r2, r3]) j = answer(j, item, ['benar', 'benar'])
    // Tiket Stasiun 1 sudah didapat, tetapi peristiwa baru muncul saat kereta berangkat.
    expect(earnedTickets(j)).toEqual([1])
    expect(j.storyEventQueue).toEqual([])
    expect(j.storyEventsSeen).toEqual([])
  })

  it('gangguan kereta muncul saat berangkat setelah tiket Stasiun 1', () => {
    const j = departToNext(withStation1Done())
    expect(j.position).toBe(2)
    expect(j.storyEventQueue).toEqual(['gangguan-kereta'])
    expect(currentStoryEvent(j)).toBe('gangguan-kereta')
  })

  it('gempa ringan muncul di pembuka Stasiun 2, yaitu saat Stasiun 2 dimasuki', () => {
    let j = resolveStoryEvent(departToNext(withStation1Done()), 'selesai')
    // Tiba di Stasiun 2 (posisi peta) belum memutar gempa; stasiun belum dimasuki.
    expect(j.storyEventQueue).toEqual([])
    j = enterStation(j, 2, S2_IDS)
    expect(j.storyEventQueue).toEqual(['gempa-ringan'])
    // Masuk lagi setelah gempa dilihat tidak memutarnya ulang.
    j = resolveStoryEvent(j, 'lewati')
    expect(enterStation(j, 2, S2_IDS).storyEventQueue).toEqual([])
  })

  it('setelah adegan: gempa (pembuka) lanjut ke Stasiun 2, gangguan kereta kembali ke peta', () => {
    expect(afterStoryEvent('gempa-ringan')).toEqual({ to: 'station', station: 2 })
    expect(afterStoryEvent('gangguan-kereta')).toEqual({ to: 'map' })
  })

  it('peristiwa cerita muncul sekali saja; kembali dan berangkat lagi tidak memutarnya ulang', () => {
    let j = departToNext(withStation1Done())
    j = resolveStoryEvent(j, 'selesai')
    j = visitStation(j, 1)
    j = departToNext(j)
    expect(j.storyEventQueue).toEqual([])
    expect(j.storyEventsSeen).toEqual(['gangguan-kereta'])
  })

  it('selama peristiwa tampil, jawaban dan perpindahan ditahan', () => {
    const j = departToNext(withStation1Done())
    expect(() => visitStation(j, 1)).toThrow(/Peristiwa cerita/)
    expect(() => submitInJourney(j, r1, r1.answerKey)).toThrow(/Peristiwa cerita/)
  })

  it('latihan ulang tidak memutar peristiwa cerita (spesifikasi butir 12)', () => {
    const j = withStation1Done()
    let practice = createPracticeRun(j.stations['1']!)
    for (const item of [r1, r2, r3]) practice = solve(practice, item)
    expect(j.storyEventQueue).toEqual([])
    expect(j.storyEventsSeen).toEqual([])
  })
})

// Aturan 5: Lewati peristiwa cerita tidak mengubah poin, status, maupun posisi.
describe('Aturan 5 — Lewati peristiwa cerita', () => {
  it('Lewati dan Selesai menghasilkan state yang sama', () => {
    const j = departToNext(withStation1Done())
    expect(resolveStoryEvent(j, 'lewati')).toEqual(resolveStoryEvent(j, 'selesai'))
  })

  it('Lewati tidak mengubah stasiun, tiket, poin, maupun posisi', () => {
    const j = departToNext(withStation1Done())
    const after = resolveStoryEvent(j, 'lewati')
    expect(after.stations).toBe(j.stations)
    expect(after.position).toBe(j.position)
    expect(after.cekAwal).toBe(j.cekAwal)
  })

  it('menolak menutup peristiwa bila tidak ada yang tampil', () => {
    expect(() => resolveStoryEvent(withStation1Done(), 'lewati')).toThrow()
  })
})

// Aturan 11: memulai perjalanan baru wajib meminta konfirmasi.
describe('Aturan 11 — perjalanan baru', () => {
  it('tanpa konfirmasi yang tepat, perjalanan baru ditolak', () => {
    expect(() => startNewJourney('', contentConfig.cekAwalItems)).toThrow(/konfirmasi/)
    expect(() => startNewJourney('ya', contentConfig.cekAwalItems)).toThrow(/konfirmasi/)
  })

  it('dengan konfirmasi, perjalanan baru dimulai kosong', () => {
    const j = startNewJourney(NEW_JOURNEY_CONFIRMATION, contentConfig.cekAwalItems)
    expect(j.stations).toEqual({})
    expect(j.position).toBe(1)
    expect(j.cekAwal.answers).toEqual({})
  })
})

// Aturan 9: hasil evaluasi terpisah dari 1.300 poin perjalanan.
describe('Aturan 9 — evaluasi terpisah dari poin perjalanan', () => {
  function playStation1(cekAwalCorrect: boolean): JourneyState {
    let j = cekAwalItems.reduce(
      (acc, item) =>
        answerCekAwal(acc, item, {
          action: cekAwalCorrect ? item.answerKey : item.options.find((o) => o.id !== item.answerKey)!.id,
          reason: cekAwalCorrect ? item.reasonKey : item.reasons.find((r) => r.id !== item.reasonKey)!.id,
        }),
      newJourney(),
    )
    j = enterStation(j, 1, S1_IDS)
    j = answer(j, r1, ['keliru', 'benar', 'benar'])
    j = answer(j, r2, ['benar', 'benar'])
    j = answer(j, r3, ['benar', 'keliru', 'benar'])
    return j
  }

  it('hasil Cek Awal tidak memengaruhi poin, bintang, tiket, maupun kemajuan stasiun', () => {
    const allCorrect = playStation1(true)
    const allWrong = playStation1(false)
    expect(scoreEvaluation(allCorrect.cekAwal, cekAwalItems).correct).toBe(12)
    expect(scoreEvaluation(allWrong.cekAwal, cekAwalItems).correct).toBe(0)
    expect(allWrong.stations).toEqual(allCorrect.stations)
    expect(stationSummary(allWrong.stations['1']!)).toEqual(stationSummary(allCorrect.stations['1']!))
    expect(earnedTickets(allWrong)).toEqual(earnedTickets(allCorrect))
  })

  it('jawaban di stasiun tidak mengubah catatan Cek Awal', () => {
    const j = withCekAwalDone()
    const after = withStation1Done()
    expect(after.cekAwal).toEqual(j.cekAwal)
  })
})

// Bagian 9: indikator peta menampilkan rintangan selesai/total; ikut aturan 3 (selesai = tindakan dan alasan benar).
describe('Indikator rintangan selesai (Bagian 9)', () => {
  it('menghitung rintangan yang tindakan dan alasannya sudah benar', () => {
    let j = enterStation(withCekAwalDone(), 1, S1_IDS)
    expect(obstacleProgressCount(getStation(j, 1)!)).toEqual({ done: 0, total: 3 })
    j = answer(j, r1, ['keliru', 'benar'])
    expect(obstacleProgressCount(getStation(j, 1)!)).toEqual({ done: 0, total: 3 })
    j = answer(j, r1, ['benar'])
    expect(obstacleProgressCount(getStation(j, 1)!)).toEqual({ done: 1, total: 3 })
    expect(obstacleProgressCount(getStation(withStation1Done(), 1)!)).toEqual({ done: 3, total: 3 })
  })
})
