import { describe, expect, it } from 'vitest'
import { cekAwalItems, contentConfig, evaluationItemIds, evaluationSetB, selectEvaluationItems } from '../../content'
import { domainSchema } from '../../content/schema'
import { compareEvaluations, scoreEvaluation } from '../evaluation'
import {
  answerCekAkhir,
  cekAkhirSet,
  currentStoryEvent,
  earnBadge,
  earnedTickets,
  enterHarapan,
  isCekAkhirDone,
  isHarapanUnlocked,
  resolveStoryEvent,
  startCekAkhir,
  visitStation,
  type JourneyState,
} from '../journey'
import { parseStoredJourney, serializeJourney } from '../persistence'
import { stationPoints } from '../scoring'
import { newJourney, withAllStationsDone, withStation1Done } from './journeyFixtures'

const resolveAll = (j: JourneyState): JourneyState => {
  let cur = j
  while (currentStoryEvent(cur)) cur = resolveStoryEvent(cur, 'lewati')
  return cur
}
const cekAkhirItems = selectEvaluationItems(evaluationSetB.items, contentConfig.cekAkhirItems)

function answerAllCekAkhir(j: JourneyState, correct: (id: string) => boolean): JourneyState {
  return cekAkhirItems.reduce((acc, item) => {
    const ok = correct(item.id)
    const wrongAction = item.options.find((o) => o.id !== item.answerKey)!.id
    return answerCekAkhir(acc, item, { action: ok ? item.answerKey : wrongAction, reason: item.reasonKey })
  }, j)
}

describe('Aturan 8: Stasiun Harapan terkunci sampai empat tiket', () => {
  it('terkunci dengan kurang dari empat tiket', () => {
    const j = withStation1Done()
    expect(isHarapanUnlocked(j)).toBe(false)
    expect(() => enterHarapan(j)).toThrow(/terkunci/)
  })

  it('terbuka setelah empat stasiun selesai; kereta tiba di Harapan', () => {
    const j = withAllStationsDone(undefined, resolveAll)
    expect(earnedTickets(j)).toEqual([1, 2, 3, 4])
    expect(isHarapanUnlocked(j)).toBe(true)
    expect(j.position).toBe('harapan')
  })

  it('tiket tetap diberikan berapa pun poinnya (aturan 3)', () => {
    const j = withAllStationsDone(() => ['keliru', 'benar', 'keliru', 'benar'], resolveAll)
    expect(earnedTickets(j)).toEqual([1, 2, 3, 4])
    expect(stationPoints(j.stations['4']!)).toBe(0)
  })

  it('peristiwa cerita gempa ringan muncul saat masuk Stasiun 2, bukan karena jawaban (aturan 6)', () => {
    const seen: string[] = []
    withAllStationsDone(undefined, (j) => {
      let cur = j
      while (currentStoryEvent(cur)) {
        seen.push(currentStoryEvent(cur)!)
        cur = resolveStoryEvent(cur, 'selesai')
      }
      return cur
    })
    expect(seen).toEqual(['gangguan-kereta', 'gempa-ringan'])
  })

  it('pemain bisa kembali ke stasiun lama lalu ke Harapan lagi', () => {
    const j = withAllStationsDone(undefined, resolveAll)
    const back = visitStation(j, 2)
    expect(enterHarapan(back).position).toBe('harapan')
  })
})

describe('Aturan 9: Cek Akhir', () => {
  const atHarapan = () => withAllStationsDone(undefined, resolveAll)

  it('hanya dapat dimulai di Stasiun Harapan', () => {
    expect(() => startCekAkhir(withStation1Done(), contentConfig.cekAkhirItems)).toThrow(/Harapan/)
  })

  it('memulai ulang tidak menghapus jawaban yang sudah ada', () => {
    let j = startCekAkhir(atHarapan(), contentConfig.cekAkhirItems)
    j = answerCekAkhir(j, cekAkhirItems[0]!, { action: 'A', reason: '1' })
    expect(startCekAkhir(j, contentConfig.cekAkhirItems)).toBe(j)
  })

  it('jawaban pertama tetap; kasus tidak bisa dijawab ulang', () => {
    let j = startCekAkhir(atHarapan(), contentConfig.cekAkhirItems)
    j = answerCekAkhir(j, cekAkhirItems[0]!, { action: 'A', reason: '1' })
    expect(() => answerCekAkhir(j, cekAkhirItems[0]!, { action: 'B', reason: '2' })).toThrow(/sudah dijawab/)
  })

  it('kasus tepat hanya bila tindakan dan alasan benar', () => {
    let j = startCekAkhir(atHarapan(), contentConfig.cekAkhirItems)
    const first = cekAkhirItems[0]!
    j = answerAllCekAkhir(j, (id) => id !== first.id)
    const result = scoreEvaluation(j.cekAkhir!, cekAkhirItems)
    expect(result).toMatchObject({ correct: cekAkhirItems.length - 1, total: cekAkhirItems.length })
  })

  it('hasil evaluasi terpisah dari poin perjalanan', () => {
    const before = atHarapan()
    const points = [1, 2, 3, 4].map((n) => stationPoints(before.stations[`${n}` as '1']!))
    let j = startCekAkhir(before, contentConfig.cekAkhirItems)
    j = answerAllCekAkhir(j, () => false)
    expect([1, 2, 3, 4].map((n) => stationPoints(j.stations[`${n}` as '1']!))).toEqual(points)
    expect(j.cekAwal).toEqual(before.cekAwal)
  })

  it('lencana hanya setelah Cek Akhir selesai, tanpa skor minimum', () => {
    let j = startCekAkhir(atHarapan(), contentConfig.cekAkhirItems)
    expect(() => earnBadge(j)).toThrow(/Cek Akhir/)
    j = answerAllCekAkhir(j, () => false)
    expect(isCekAkhirDone(j)).toBe(true)
    expect(earnBadge(j).badgeEarned).toBe(true)
  })

  it('memakai set yang tidak dipakai di Cek Awal (urutan acak untuk penelitian, Bagian 11A)', () => {
    expect(cekAkhirSet(atHarapan())).toBe('B')
    expect(startCekAkhir(atHarapan(), evaluationItemIds.B).cekAkhir!.set).toBe('B')
    const swapped: JourneyState = { ...atHarapan(), cekAwal: { ...atHarapan().cekAwal, set: 'B', itemIds: [...evaluationItemIds.B] } }
    expect(cekAkhirSet(swapped)).toBe('A')
    const j = startCekAkhir(swapped, evaluationItemIds.A)
    expect(j.cekAkhir).toMatchObject({ phase: 'cek-akhir', set: 'A', itemIds: evaluationItemIds.A })
    expect(() => startCekAkhir(swapped, evaluationItemIds.B)).toThrow(/Set A/)
  })
})

describe('Perbandingan Cek Awal–Cek Akhir per ranah (Bagian 11C)', () => {
  it('memuat keenam ranah, dengan total per set', () => {
    let j = startCekAkhir(withAllStationsDone(undefined, resolveAll), contentConfig.cekAkhirItems)
    j = answerAllCekAkhir(j, (id) => !id.startsWith('B3'))
    const awal = scoreEvaluation(j.cekAwal, cekAwalItems)
    const akhir = scoreEvaluation(j.cekAkhir!, cekAkhirItems)
    const rows = compareEvaluations(domainSchema.options, awal, akhir)
    expect(rows.map((r) => r.domain)).toEqual([...domainSchema.options])
    const eko = rows.find((r) => r.domain === 'ekonomi')!
    expect(eko.akhir).toEqual({ correct: 0, total: 2 })
    expect(eko.allCorrect).toBe(false)
    expect(rows.find((r) => r.domain === 'mental-emosional')!.allCorrect).toBe(true)
    expect(eko.awal.total).toBe(2)
  })
})

describe('Penyimpanan v2 dan migrasi dari v1 (aturan 11)', () => {
  it('kemajuan v1 dimigrasi tanpa kehilangan data', () => {
    const v2 = withStation1Done()
    const { cekAkhir, badgeEarned, ...rest } = v2
    void cekAkhir
    void badgeEarned
    const v1 = { ...rest, schemaVersion: 1 }
    const parsed = parseStoredJourney(JSON.stringify(v1))
    expect(parsed).toEqual(v2)
  })

  it('Cek Akhir dan lencana tersimpan dan terbaca ulang', () => {
    let j = startCekAkhir(withAllStationsDone(undefined, resolveAll), contentConfig.cekAkhirItems)
    j = earnBadge(answerAllCekAkhir(j, () => true))
    expect(parseStoredJourney(serializeJourney(j))).toEqual(j)
  })

  it('perjalanan baru dimulai tanpa Cek Akhir dan lencana', () => {
    expect(newJourney()).toMatchObject({ cekAkhir: null, badgeEarned: false })
  })
})
