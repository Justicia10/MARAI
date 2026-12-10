/**
 * Peristiwa cerita tetap (aturan 5 dan 6; Bagian 8 dokumen konsep).
 * Pemicunya hanya perpindahan di peta, tidak pernah jawaban pemain.
 */
import type { StationNumber } from './constants'

export const STORY_EVENT_IDS = ['gangguan-kereta', 'gempa-ringan'] as const
export type StoryEventId = (typeof STORY_EVENT_IDS)[number]

export type StoryTrigger =
  /** Kereta berangkat dari stasiun ini setelah tiketnya didapat. */
  | { type: 'depart'; station: StationNumber }
  /** Kereta tiba di stasiun ini (pembuka stasiun). */
  | { type: 'arrive'; station: StationNumber }

export const STORY_EVENTS: readonly { id: StoryEventId; trigger: StoryTrigger }[] = [
  // Transisi Stasiun 1 → Stasiun 2, setelah tiket Kenal Diri.
  { id: 'gangguan-kereta', trigger: { type: 'depart', station: 1 } },
  // Pembuka Stasiun 2.
  { id: 'gempa-ringan', trigger: { type: 'arrive', station: 2 } },
]

/** Peristiwa yang dipicu perpindahan ini dan belum pernah muncul. Setiap peristiwa muncul sekali. */
export function eventsForTrigger(trigger: StoryTrigger, seen: readonly StoryEventId[]): StoryEventId[] {
  return STORY_EVENTS.filter(
    (e) => e.trigger.type === trigger.type && e.trigger.station === trigger.station && !seen.includes(e.id),
  ).map((e) => e.id)
}

/** 'selesai' setelah adegan ditonton; 'lewati' tanpa konsekuensi (aturan 5). */
export type StoryEventExit = 'selesai' | 'lewati'

/**
 * Ke mana pemain diarahkan setelah adegan ditutup: peristiwa 'arrive' adalah pembuka stasiun,
 * jadi pemain langsung masuk ke stasiun itu; selain itu kembali ke peta.
 */
export function afterStoryEvent(id: StoryEventId): { to: 'station'; station: StationNumber } | { to: 'map' } {
  const trigger = STORY_EVENTS.find((e) => e.id === id)!.trigger
  return trigger.type === 'arrive' ? { to: 'station', station: trigger.station } : { to: 'map' }
}
