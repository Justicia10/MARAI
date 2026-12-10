import { describe, expect, it } from 'vitest'
import { cekAwalItems, contentConfig, evaluationItemsFor, evaluationSetA, evaluationSetB, selectEvaluationItems } from '../../content'
import {
  answerEvaluationItem,
  canRevealResults,
  chooseCekAwalSet,
  createEvaluationRun,
  isEvaluationComplete,
  nextEvaluationItemId,
  otherSet,
  scoreEvaluation,
  type EvaluationRun,
} from '../evaluation'

// Catatan pendek (satu kasus per ranah), seperti simpanan dari versi prototipe sebelumnya.
const SHORT_IDS = ['A1.1', 'A2.1', 'A3.1', 'A4.1', 'A5.1', 'A6.1']
const items = selectEvaluationItems(evaluationSetA.items, SHORT_IDS)
const ids = items.map((i) => i.id)
const wrongAction = (i: (typeof items)[number]) => i.options.find((o) => o.id !== i.answerKey)!.id
const wrongReason = (i: (typeof items)[number]) => i.reasons.find((r) => r.id !== i.reasonKey)!.id

function answerAll(pattern: ('tepat' | 'tindakan-keliru' | 'alasan-keliru')[]): EvaluationRun {
  let run = createEvaluationRun('cek-awal', 'A', ids)
  items.forEach((item, i) => {
    const p = pattern[i] ?? 'tepat'
    run = answerEvaluationItem(run, item, {
      action: p === 'tindakan-keliru' ? wrongAction(item) : item.answerKey,
      reason: p === 'alasan-keliru' ? wrongReason(item) : item.reasonKey,
    })
  })
  return run
}

describe('Cek Awal dan Cek Akhir 12 kasus (Bagian 11A)', () => {
  it('config.json memakai 12 kasus per set, dua per ranah', () => {
    for (const list of [cekAwalItems, evaluationItemsFor({ set: 'B', itemIds: contentConfig.cekAkhirItems })]) {
      expect(list).toHaveLength(12)
      const perDomain = new Map<string, number>()
      for (const i of list) perDomain.set(i.domain, (perDomain.get(i.domain) ?? 0) + 1)
      expect([...perDomain.values()]).toEqual([2, 2, 2, 2, 2, 2])
    }
    expect(evaluationSetA.items).toHaveLength(12)
    expect(evaluationSetB.items).toHaveLength(12)
  })

  it('simpanan lama dengan 6 kasus tetap memakai daftar kasusnya sendiri', () => {
    const run = createEvaluationRun('cek-awal', 'A', SHORT_IDS)
    expect(evaluationItemsFor(run).map((i) => i.id)).toEqual(SHORT_IDS)
  })

  it('kasus harus berasal dari set yang dipakai', () => {
    expect(() => createEvaluationRun('cek-awal', 'A', ['B1.1'])).toThrow(/Set A/)
    expect(evaluationItemsFor(createEvaluationRun('cek-awal', 'B', ['B1.1', 'B2.1'])).map((i) => i.id)).toEqual(['B1.1', 'B2.1'])
  })
})

describe('Urutan set untuk penelitian (Bagian 11A)', () => {
  it('bawaan "tetap": Set A di Cek Awal, berapa pun hasil undian', () => {
    expect(chooseCekAwalSet('tetap', () => 0.99)).toBe('A')
    expect(chooseCekAwalSet('tetap', () => 0)).toBe('A')
    expect(contentConfig.researchSetOrder).toBe('tetap')
  })

  it('"acak": sebagian pemain mendapat Set B lebih dulu', () => {
    expect(chooseCekAwalSet('acak', () => 0.1)).toBe('A')
    expect(chooseCekAwalSet('acak', () => 0.7)).toBe('B')
  })

  it('Cek Akhir memakai set yang lain', () => {
    expect(otherSet('A')).toBe('B')
    expect(otherSet('B')).toBe('A')
  })
})

// Aturan 9.
describe('Aturan 9 — evaluasi', () => {
  it('satu kasus tepat hanya bila tindakan dan alasan benar', () => {
    const result = scoreEvaluation(answerAll(['tepat', 'tindakan-keliru', 'alasan-keliru']), items)
    expect(result.correct).toBe(4)
    expect(result.total).toBe(6)
    expect(result.byDomain['fisik-kesehatan-reproduksi']).toEqual({ correct: 1, total: 1 })
    expect(result.byDomain['mental-emosional']).toEqual({ correct: 0, total: 1 })
    expect(result.byDomain['ekonomi']).toEqual({ correct: 0, total: 1 })
  })

  it('setiap kasus hanya dapat dijawab sekali', () => {
    const run = answerEvaluationItem(createEvaluationRun('cek-awal', 'A', ids), items[0]!, {
      action: wrongAction(items[0]!),
      reason: items[0]!.reasonKey,
    })
    expect(() => answerEvaluationItem(run, items[0]!, { action: items[0]!.answerKey, reason: items[0]!.reasonKey })).toThrow(/sudah dijawab/)
  })

  it('alasan tetap diminta meskipun tindakan keliru', () => {
    const run = createEvaluationRun('cek-awal', 'A', ids)
    expect(() => answerEvaluationItem(run, items[0]!, { action: wrongAction(items[0]!), reason: '' })).toThrow(/Alasan/)
  })

  it('menolak kasus yang bukan bagian evaluasi ini', () => {
    const other = evaluationSetA.items.find((i) => i.id === 'A1.2')!
    expect(() => answerEvaluationItem(createEvaluationRun('cek-awal', 'A', ids), other, { action: 'A', reason: '1' })).toThrow(/bukan bagian/)
  })

  it('kasus dijawab berurutan sampai selesai', () => {
    let run = createEvaluationRun('cek-awal', 'A', ids)
    expect(nextEvaluationItemId(run)).toBe('A1.1')
    run = answerEvaluationItem(run, items[0]!, { action: 'A', reason: '1' })
    expect(nextEvaluationItemId(run)).toBe('A2.1')
    expect(isEvaluationComplete(run)).toBe(false)
    expect(() => scoreEvaluation(run, items)).toThrow(/belum selesai/)
  })

  it('hasil Cek Awal tidak dibuka sebelum perjalanan selesai (empat tiket)', () => {
    const run = answerAll([])
    expect(canRevealResults(run, 0)).toBe(false)
    expect(canRevealResults(run, 1)).toBe(false)
    expect(canRevealResults(run, 4)).toBe(true)
  })

  it('hasil Cek Akhir dibuka setelah semua kasus dijawab', () => {
    const empty = createEvaluationRun('cek-akhir', 'B', ['B1.1'])
    expect(canRevealResults(empty, 4)).toBe(false)
  })
})
