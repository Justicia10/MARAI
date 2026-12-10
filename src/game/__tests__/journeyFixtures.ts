import { cekAwalItems, contentConfig, stations } from '../../content'
import { answerCekAwal, createJourney, departToNext, enterStation, submitInJourney, type JourneyState } from '../journey'
import type { StationNumber } from '../constants'
import { currentStage, triedChoices } from '../progress'
import type { ScorableItem } from '../types'
import { r1, r2, r3, s1 } from './fixtures'

export const S1_IDS = s1.obstacles.map((o) => o.id)

export function newJourney(): JourneyState {
  return createJourney(contentConfig.cekAwalItems)
}

/** Cek Awal dijawab seluruhnya (benar semua; hasilnya tidak memengaruhi apa pun). */
export function withCekAwalDone(j: JourneyState = newJourney()): JourneyState {
  return cekAwalItems.reduce((acc, item) => answerCekAwal(acc, item, { action: item.answerKey, reason: item.reasonKey }), j)
}

function choice(j: JourneyState, item: ScorableItem, ok: boolean): string {
  const pos = j.position === 'harapan' ? 1 : j.position
  const st = j.stations[`${pos}`]!.obstacles[item.id]!
  const part = currentStage(st)
  if (part === 'done') throw new Error('selesai')
  const key = part === 'action' ? item.answerKey : item.reasonKey
  if (ok) return key
  const list = part === 'action' ? item.options : item.reasons
  return list.find((c) => c.id !== key && !triedChoices(st, part).includes(c.id))!.id
}

export function answer(j: JourneyState, item: ScorableItem, steps: ('benar' | 'keliru')[]): JourneyState {
  return steps.reduce((acc, s) => submitInJourney(acc, item, choice(acc, item, s === 'benar')).journey, j)
}

/** Cek Awal selesai dan Stasiun 1 dituntaskan sempurna; posisi masih di Stasiun 1. */
export function withStation1Done(): JourneyState {
  let j = enterStation(withCekAwalDone(), 1, S1_IDS)
  for (const item of [r1, r2, r3]) j = answer(j, item, ['benar', 'benar'])
  return j
}

/**
 * Keempat stasiun dituntaskan berurutan lewat peta dan keberangkatan kereta.
 * `pattern(id)` menentukan langkah per rintangan (bawaan: benar sejak awal).
 * Peristiwa cerita diselesaikan sepanjang jalan. Posisi akhir: Stasiun Harapan.
 */
export function withAllStationsDone(
  pattern: (id: string) => ('benar' | 'keliru')[] = () => ['benar', 'benar'],
  resolve: (j: JourneyState) => JourneyState = (j) => j,
): JourneyState {
  let j = withCekAwalDone()
  for (const content of stations) {
    const n = content.station as StationNumber
    j = resolve(enterStation(j, n, content.obstacles.map((o) => o.id)))
    for (const o of content.obstacles) j = answer(j, o, pattern(o.id))
    j = resolve(departToNext(j))
  }
  return j
}
