/**
 * State perjalanan utuh: Cek Awal, kemajuan stasiun, tiket, posisi, dan peristiwa cerita.
 * Fungsi murni; penyimpanan ada di persistence.ts (serialisasi) dan src/lib/storage.ts (localStorage).
 *
 * Aturan: 3 (tiket), 5–6 (peristiwa cerita), 8 (Stasiun Harapan), 9 (Cek Awal), 11 (jeda/lanjut).
 * Latihan ulang (practice.ts) sengaja tidak menjadi bagian dari state ini, sehingga tidak pernah disimpan.
 */
import { STATION_NUMBERS, TICKETS_FOR_HARAPAN, type StationNumber } from './constants'
import {
  answerEvaluationItem,
  createEvaluationRun,
  isEvaluationComplete,
  otherSet,
  type EvaluationAnswer,
  type EvaluationItemRef,
  type EvaluationSet,
  type EvaluationRun,
} from './evaluation'
import { leaveHalteJeda, type HalteJedaExit } from './halteJeda'
import { createStationProgress, hasTicket, submitAnswer, type SubmitResult } from './progress'
import { eventsForTrigger, type StoryEventExit, type StoryEventId } from './storyEvents'
import type { ScorableItem, StationProgress } from './types'

export const JOURNEY_SCHEMA_VERSION = 2

/** Posisi di peta: salah satu stasiun atau Stasiun Harapan. */
export type MapPosition = StationNumber | 'harapan'

export interface JourneyState {
  schemaVersion: typeof JOURNEY_SCHEMA_VERSION
  cekAwal: EvaluationRun
  /** Kemajuan stasiun yang sudah pernah dimasuki. */
  stations: Partial<Record<`${StationNumber}`, StationProgress>>
  position: MapPosition
  /** Peristiwa cerita yang sudah muncul (ditonton atau dilewati). */
  storyEventsSeen: StoryEventId[]
  /** Peristiwa yang menunggu ditampilkan, berurutan. */
  storyEventQueue: StoryEventId[]
  /** Cek Akhir di Stasiun Harapan; null sampai dimulai (Bagian 10–11). */
  cekAkhir: EvaluationRun | null
  /** Lencana Pelajar MARAI: setelah Cek Akhir selesai dan hasilnya ditinjau (Bagian 8 › Reward). */
  badgeEarned: boolean
}

export function createJourney(cekAwalItemIds: readonly string[], cekAwalSet: EvaluationSet = 'A'): JourneyState {
  return {
    schemaVersion: JOURNEY_SCHEMA_VERSION,
    cekAwal: createEvaluationRun('cek-awal', cekAwalSet, cekAwalItemIds),
    stations: {},
    position: 1,
    storyEventsSeen: [],
    storyEventQueue: [],
    cekAkhir: null,
    badgeEarned: false,
  }
}

export function getStation(journey: JourneyState, n: StationNumber): StationProgress | undefined {
  return journey.stations[`${n}`]
}

// --- Cek Awal -----------------------------------------------------------------

export function isCekAwalDone(journey: JourneyState): boolean {
  return isEvaluationComplete(journey.cekAwal)
}

export function answerCekAwal(journey: JourneyState, item: EvaluationItemRef, answer: EvaluationAnswer): JourneyState {
  return { ...journey, cekAwal: answerEvaluationItem(journey.cekAwal, item, answer) }
}

// --- Tiket dan kunci ------------------------------------------------------------

/** Stasiun yang tiketnya sudah didapat (aturan 3). */
export function earnedTickets(journey: JourneyState): StationNumber[] {
  return STATION_NUMBERS.filter((n) => {
    const s = getStation(journey, n)
    return s !== undefined && hasTicket(s)
  })
}

/**
 * Stasiun 1 terbuka setelah Cek Awal (Bagian 9 butir 1).
 * Stasiun berikutnya terbuka setelah tiket stasiun sebelumnya (Bagian 9 butir 3).
 */
export function isStationUnlocked(journey: JourneyState, n: StationNumber): boolean {
  if (!isCekAwalDone(journey)) return false
  if (n === 1) return true
  const prev = getStation(journey, (n - 1) as StationNumber)
  return prev !== undefined && hasTicket(prev)
}

/** Aturan 8: Stasiun Harapan terkunci sampai empat tiket didapat. */
export function isHarapanUnlocked(journey: JourneyState): boolean {
  return earnedTickets(journey).length >= TICKETS_FOR_HARAPAN
}

// --- Stasiun --------------------------------------------------------------------

/**
 * Memasuki stasiun yang terbuka. Kemajuan yang sudah ada tidak pernah diubah,
 * sehingga stasiun yang selesai dapat dikunjungi lagi tanpa mengubah tiket atau poin (Bagian 9 butir 7).
 * Peristiwa pembuka stasiun (mis. gempa ringan di Stasiun 2) masuk antrean saat stasiun dimasuki,
 * sekali saja (aturan 6).
 */
export function enterStation(journey: JourneyState, n: StationNumber, obstacleIds: readonly string[]): JourneyState {
  if (!isStationUnlocked(journey, n)) throw new Error(`Stasiun ${n} masih terkunci`)
  assertNoPendingEvent(journey)
  const existing = getStation(journey, n)
  return {
    ...journey,
    position: n,
    stations: existing ? journey.stations : { ...journey.stations, [`${n}`]: createStationProgress(n, obstacleIds) },
    storyEventQueue: eventsForTrigger({ type: 'arrive', station: n }, journey.storyEventsSeen),
  }
}

function activeStation(journey: JourneyState): StationProgress {
  if (journey.position === 'harapan') throw new Error('Tidak ada rintangan di Stasiun Harapan')
  const s = getStation(journey, journey.position)
  if (!s) throw new Error(`Stasiun ${journey.position} belum dimasuki`)
  return s
}

function withStation(journey: JourneyState, station: StationProgress): JourneyState {
  return { ...journey, stations: { ...journey.stations, [`${station.station}`]: station } }
}

/** Mengirim jawaban di stasiun aktif. Jawaban tidak pernah memicu peristiwa cerita (aturan 6). */
export function submitInJourney(
  journey: JourneyState,
  item: ScorableItem,
  choiceId: string,
): { journey: JourneyState; result: SubmitResult } {
  assertNoPendingEvent(journey)
  const result = submitAnswer(activeStation(journey), item, choiceId)
  return { journey: withStation(journey, result.state), result }
}

export function leaveHalteJedaInJourney(journey: JourneyState, exit: HalteJedaExit): JourneyState {
  return withStation(journey, leaveHalteJeda(activeStation(journey), exit))
}

// --- Perpindahan dan peristiwa cerita ------------------------------------------

/**
 * Kereta berangkat ke pemberhentian berikutnya setelah pemain memilih lanjut (Bagian 9 butir 3).
 * Memasukkan peristiwa cerita yang dipicu keberangkatan ke antrean. Peristiwa pembuka stasiun
 * tujuan baru muncul saat stasiun itu dimasuki (enterStation), sehingga stasiun yang belum
 * tersedia di prototipe tidak menahan pemain di adegan tanpa isi.
 */
export function departToNext(journey: JourneyState): JourneyState {
  assertNoPendingEvent(journey)
  const from = journey.position
  if (from === 'harapan') throw new Error('Stasiun Harapan adalah pemberhentian terakhir')
  const station = getStation(journey, from)
  if (!station || !hasTicket(station)) throw new Error(`Tiket Stasiun ${from} belum didapat`)

  const to: MapPosition = from === 4 ? 'harapan' : ((from + 1) as StationNumber)
  if (to === 'harapan' && !isHarapanUnlocked(journey)) throw new Error('Stasiun Harapan masih terkunci')

  return { ...journey, position: to, storyEventQueue: eventsForTrigger({ type: 'depart', station: from }, journey.storyEventsSeen) }
}

/**
 * Pindah ke stasiun yang sudah terbuka di peta (mis. membaca ulang materi).
 * Tidak memicu peristiwa cerita.
 */
export function visitStation(journey: JourneyState, n: StationNumber): JourneyState {
  assertNoPendingEvent(journey)
  if (!isStationUnlocked(journey, n)) throw new Error(`Stasiun ${n} masih terkunci`)
  if (!getStation(journey, n)) throw new Error(`Stasiun ${n} belum pernah dimasuki`)
  return { ...journey, position: n }
}

export function currentStoryEvent(journey: JourneyState): StoryEventId | null {
  return journey.storyEventQueue[0] ?? null
}

/**
 * Menutup peristiwa cerita yang sedang tampil. 'selesai' dan 'lewati' menghasilkan state yang sama:
 * poin, status, dan posisi tidak berubah (aturan 5).
 */
export function resolveStoryEvent(journey: JourneyState, exit: StoryEventExit): JourneyState {
  void exit
  const [current, ...rest] = journey.storyEventQueue
  if (!current) throw new Error('Tidak ada peristiwa cerita yang sedang tampil')
  return { ...journey, storyEventQueue: rest, storyEventsSeen: [...journey.storyEventsSeen, current] }
}

// --- Stasiun Harapan (aturan 8 dan 9; Bagian 10–11) ------------------------------

/** Pindah ke Stasiun Harapan dari peta. Hanya bila empat tiket sudah didapat (aturan 8). */
export function enterHarapan(journey: JourneyState): JourneyState {
  assertNoPendingEvent(journey)
  if (!isHarapanUnlocked(journey)) throw new Error('Stasiun Harapan masih terkunci')
  return { ...journey, position: 'harapan' }
}

/**
 * Memulai Cek Akhir di Stasiun Harapan (setelah pesan penutup). Bila sudah dimulai,
 * state tidak berubah: jawaban pertama tetap tersimpan dan tidak pernah diulang.
 */
/** Cek Akhir memakai set yang tidak dipakai di Cek Awal; `itemIds` harus dari set itu (lihat cekAkhirSet). */
export function startCekAkhir(journey: JourneyState, itemIds: readonly string[]): JourneyState {
  if (journey.position !== 'harapan') throw new Error('Cek Akhir hanya di Stasiun Harapan')
  if (!isHarapanUnlocked(journey)) throw new Error('Stasiun Harapan masih terkunci')
  if (journey.cekAkhir) return journey
  return { ...journey, cekAkhir: createEvaluationRun('cek-akhir', cekAkhirSet(journey), itemIds) }
}

export function answerCekAkhir(journey: JourneyState, item: EvaluationItemRef, answer: EvaluationAnswer): JourneyState {
  if (!journey.cekAkhir) throw new Error('Cek Akhir belum dimulai')
  return { ...journey, cekAkhir: answerEvaluationItem(journey.cekAkhir, item, answer) }
}

export function cekAkhirSet(journey: JourneyState): EvaluationSet {
  return otherSet(journey.cekAwal.set)
}

export function isCekAkhirDone(journey: JourneyState): boolean {
  return journey.cekAkhir !== null && isEvaluationComplete(journey.cekAkhir)
}

/**
 * Lencana diberikan setelah Cek Akhir selesai dan hasilnya ditinjau, bukan karena skor minimum
 * (Bagian 8 › Reward; Bagian 11C).
 */
export function earnBadge(journey: JourneyState): JourneyState {
  if (!isCekAkhirDone(journey)) throw new Error('Selesaikan Cek Akhir dulu')
  return journey.badgeEarned ? journey : { ...journey, badgeEarned: true }
}

function assertNoPendingEvent(journey: JourneyState) {
  if (journey.storyEventQueue.length > 0) throw new Error('Peristiwa cerita sedang tampil; selesaikan atau lewati dulu')
}

// --- Perjalanan baru ------------------------------------------------------------

/** Nilai konfirmasi eksplisit dari dialog “Ya, mulai baru” (aturan 11). */
export const NEW_JOURNEY_CONFIRMATION = 'ya-mulai-baru' as const

/**
 * Memulai perjalanan baru. Wajib membawa konfirmasi eksplisit agar kemajuan tidak terhapus
 * secara tidak sengaja (aturan 11; Bagian 9 butir 8).
 */
export function startNewJourney(
  confirmation: string,
  cekAwalItemIds: readonly string[],
  cekAwalSet: EvaluationSet = 'A',
): JourneyState {
  if (confirmation !== NEW_JOURNEY_CONFIRMATION) throw new Error('Memulai perjalanan baru memerlukan konfirmasi')
  return createJourney(cekAwalItemIds, cekAwalSet)
}
