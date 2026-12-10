import { getPlayableObstacle, stations } from '../../content'
import { createStationProgress, currentStage, submitAnswer, triedChoices } from '../progress'
import type { ScorableItem, StationProgress } from '../types'

/** Stasiun 1 dari konten asli (sudah divalidasi skema). */
export const s1 = stations[0]!
function at(i: number): ScorableItem {
  const o = s1.obstacles[i]
  if (!o) throw new Error(`Rintangan ke-${i + 1} tidak ada di s1.json`)
  return getPlayableObstacle(o, 'utama')
}
export const r1 = at(0)
export const r2 = at(1)
export const r3 = at(2)
export const r2Ringan: ScorableItem = getPlayableObstacle(s1.obstacles[1]!, 'ringan')

export function newS1(): StationProgress {
  return createStationProgress(1, s1.obstacles.map((o) => o.id))
}

/** Pilihan keliru yang belum dicoba untuk tahap aktif. */
export function wrongChoice(state: StationProgress, item: ScorableItem): string {
  const o = state.obstacles[item.id]!
  const part = currentStage(o)
  if (part === 'done') throw new Error('Rintangan sudah selesai')
  const choices = part === 'action' ? item.options : item.reasons
  const key = part === 'action' ? item.answerKey : item.reasonKey
  const tried = triedChoices(o, part)
  const c = choices.find((x) => x.id !== key && !tried.includes(x.id))
  if (!c) throw new Error(`Tidak ada pilihan keliru tersisa pada ${item.id}`)
  return c.id
}

export function rightChoice(state: StationProgress, item: ScorableItem): string {
  return currentStage(state.obstacles[item.id]!) === 'action' ? item.answerKey : item.reasonKey
}

/** Kirim berurutan untuk tahap aktif: 'benar' atau 'keliru'. */
export function play(state: StationProgress, item: ScorableItem, steps: ('benar' | 'keliru')[]): StationProgress {
  let s = state
  for (const step of steps) {
    s = submitAnswer(s, item, step === 'benar' ? rightChoice(s, item) : wrongChoice(s, item)).state
  }
  return s
}

/** Selesaikan rintangan dengan sempurna. */
export function solve(state: StationProgress, item: ScorableItem): StationProgress {
  return play(state, item, ['benar', 'benar'])
}
