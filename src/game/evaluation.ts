/**
 * Cek Awal dan Cek Akhir (aturan 9; Bagian 11; spesifikasi butir 1 dan 4).
 * - Setiap kasus dijawab satu kali: tindakan dan alasan, keduanya wajib meski tindakan keliru.
 * - Tidak ada umpan balik per kasus dan tidak ada Halte Jeda.
 * - Satu kasus tepat hanya bila tindakan dan alasan benar.
 * - Hasil terpisah dari 1.300 poin perjalanan.
 */
import type { ScorableItem } from './types'

export type EvaluationSet = 'A' | 'B'
/** Fase evaluasi. Set dan fase dipisah karena untuk penelitian urutan set dapat ditukar (Bagian 11A). */
export type EvaluationPhase = 'cek-awal' | 'cek-akhir'

export interface EvaluationItemRef extends ScorableItem {
  domain: string
}

export interface EvaluationAnswer {
  action: string
  reason: string
}

export interface EvaluationRun {
  phase: EvaluationPhase
  set: EvaluationSet
  itemIds: string[]
  answers: Record<string, EvaluationAnswer>
}

/**
 * Urutan set untuk penelitian (Bagian 11A): 'tetap' = Set A di Cek Awal, Set B di Cek Akhir;
 * 'acak' = sebagian pemain mendapat Set B lebih dulu. Bawaan prototipe: 'tetap'.
 */
export type SetOrderMode = 'tetap' | 'acak'

/** Set untuk Cek Awal. `random` disuntikkan agar dapat dites (mengembalikan [0, 1)). */
export function chooseCekAwalSet(mode: SetOrderMode, random: () => number): EvaluationSet {
  if (mode === 'tetap') return 'A'
  return random() < 0.5 ? 'A' : 'B'
}

/** Cek Akhir selalu memakai set yang tidak dipakai di Cek Awal. */
export function otherSet(set: EvaluationSet): EvaluationSet {
  return set === 'A' ? 'B' : 'A'
}

export function createEvaluationRun(
  phase: EvaluationPhase,
  set: EvaluationSet,
  itemIds: readonly string[],
): EvaluationRun {
  if (itemIds.length === 0) throw new Error('Evaluasi harus punya minimal satu kasus')
  if (new Set(itemIds).size !== itemIds.length) throw new Error('ID kasus evaluasi tidak boleh ganda')
  if (itemIds.some((id) => !id.startsWith(set))) throw new Error(`Semua kasus harus dari Set ${set}`)
  return { phase, set, itemIds: [...itemIds], answers: {} }
}

/** Mencatat jawaban satu kasus. Jawaban pertama bersifat tetap; tidak bisa dijawab ulang. */
export function answerEvaluationItem(
  run: EvaluationRun,
  item: EvaluationItemRef,
  answer: EvaluationAnswer,
): EvaluationRun {
  if (!run.itemIds.includes(item.id)) throw new Error(`Kasus ${item.id} bukan bagian evaluasi ini`)
  if (run.answers[item.id]) throw new Error(`Kasus ${item.id} sudah dijawab`)
  if (!item.options.some((o) => o.id === answer.action)) throw new Error(`Tindakan ${answer.action} tidak ada pada ${item.id}`)
  if (!item.reasons.some((r) => r.id === answer.reason)) throw new Error(`Alasan ${answer.reason} tidak ada pada ${item.id}`)
  return { ...run, answers: { ...run.answers, [item.id]: { ...answer } } }
}

export function isEvaluationComplete(run: EvaluationRun): boolean {
  return run.itemIds.every((id) => run.answers[id] !== undefined)
}

/** Kasus berikutnya yang belum dijawab, atau null. */
export function nextEvaluationItemId(run: EvaluationRun): string | null {
  return run.itemIds.find((id) => run.answers[id] === undefined) ?? null
}

export function isCaseCorrect(item: ScorableItem, answer: EvaluationAnswer | undefined): boolean {
  return answer !== undefined && answer.action === item.answerKey && answer.reason === item.reasonKey
}

export interface EvaluationResult {
  /** Jumlah kasus tepat (tindakan dan alasan benar). */
  correct: number
  total: number
  byDomain: Record<string, { correct: number; total: number }>
}

/** Hasil dinyatakan sebagai jumlah kasus tepat per ranah dan total, bukan persentase. */
export function scoreEvaluation(run: EvaluationRun, items: readonly EvaluationItemRef[]): EvaluationResult {
  if (!isEvaluationComplete(run)) throw new Error('Evaluasi belum selesai')
  const byDomain: EvaluationResult['byDomain'] = {}
  let correct = 0
  for (const id of run.itemIds) {
    const item = items.find((i) => i.id === id)
    if (!item) throw new Error(`Konten kasus ${id} tidak ditemukan`)
    const ok = isCaseCorrect(item, run.answers[id])
    const d = (byDomain[item.domain] ??= { correct: 0, total: 0 })
    d.total += 1
    if (ok) {
      d.correct += 1
      correct += 1
    }
  }
  return { correct, total: run.itemIds.length, byDomain }
}

/** Jumlah tiket yang menandai akhir perjalanan (empat stasiun; aturan 8). */
export const TICKETS_FOR_JOURNEY_END = 4

/**
 * Kapan hasil dan pembahasan boleh ditampilkan:
 * - Cek Awal: setelah perjalanan selesai (empat tiket).
 * - Cek Akhir: setelah semua kasus dijawab.
 */
export function canRevealResults(run: EvaluationRun, ticketCount: number): boolean {
  return run.phase === 'cek-awal' ? ticketCount >= TICKETS_FOR_JOURNEY_END && isEvaluationComplete(run) : isEvaluationComplete(run)
}

export interface DomainComparison {
  domain: string
  awal: { correct: number; total: number }
  akhir: { correct: number; total: number }
  /** Semua kasus Cek Akhir di ranah ini tepat (“Sudah tepat pada kedua kasus”). */
  allCorrect: boolean
}

/**
 * Perbandingan Cek Awal dan Cek Akhir per ranah (Bagian 11C). Urutan mengikuti `domains`.
 * Jumlah kasus tiap set bisa berbeda (prototipe memakai Cek Awal versi pendek), sehingga
 * setiap angka selalu disertai totalnya; tidak ada persentase.
 */
export function compareEvaluations(
  domains: readonly string[],
  awal: EvaluationResult,
  akhir: EvaluationResult,
): DomainComparison[] {
  return domains.map((domain) => {
    const a = awal.byDomain[domain] ?? { correct: 0, total: 0 }
    const b = akhir.byDomain[domain] ?? { correct: 0, total: 0 }
    return { domain, awal: { ...a }, akhir: { ...b }, allCorrect: b.total > 0 && b.correct === b.total }
  })
}
