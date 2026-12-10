import { cekAwalItems, contentConfig } from '../../content'
import { answerCekAwal, createJourney, enterStation, submitInJourney, type JourneyState } from '../journey'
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
  const st = j.stations['1']!.obstacles[item.id]!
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
