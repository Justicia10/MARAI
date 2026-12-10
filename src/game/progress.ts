import { nextWrongCount, shouldTriggerHalteJeda } from './halteJeda'
import type { ObstacleProgress, Part, RunMode, ScorableItem, Stage, StationProgress, Variant } from './types'

export function createObstacleProgress(id: string): ObstacleProgress {
  return {
    id,
    firstAttempt: { action: null, reason: null },
    completed: false,
    variant: null,
    actionSolved: false,
    reasonSolved: false,
    triedActions: [],
    triedReasons: [],
    consecutiveWrong: 0,
    halteJedaCount: 0,
  }
}

export function createStationProgress(
  station: number,
  obstacleIds: readonly string[],
  mode: RunMode = 'journey',
): StationProgress {
  if (obstacleIds.length === 0) throw new Error('Stasiun harus punya minimal satu rintangan')
  return {
    station,
    mode,
    obstacleOrder: [...obstacleIds],
    obstacles: Object.fromEntries(obstacleIds.map((id) => [id, createObstacleProgress(id)])),
    activeObstacleId: obstacleIds[0] ?? null,
    halteJeda: null,
  }
}

/** Tahap aktif: alasan baru terbuka setelah tindakan benar (spesifikasi butir 4). */
export function currentStage(obstacle: ObstacleProgress): Stage {
  if (!obstacle.actionSolved) return 'action'
  if (!obstacle.reasonSolved) return 'reason'
  return 'done'
}

/** Opsi yang sudah dicoba pada tahap tertentu (ditampilkan nonaktif, “Sudah dicoba”). */
export function triedChoices(obstacle: ObstacleProgress, part: Part): readonly string[] {
  return part === 'action' ? obstacle.triedActions : obstacle.triedReasons
}

export interface SubmitResult {
  state: StationProgress
  /** Tahap yang dinilai pada pengiriman ini. */
  part: Part
  correct: boolean
  /** True bila ini pengiriman pertama untuk tahap tersebut (yang dicatat untuk poin). */
  firstSubmission: boolean
  /** Rintangan baru saja selesai pada pengiriman ini. */
  obstacleCompleted: boolean
  /** Halte Jeda muncul akibat pengiriman ini. */
  halteJeda: boolean
}

/**
 * Mengirim satu pilihan untuk tahap aktif (tindakan, lalu alasan) pada rintangan aktif.
 *
 * - Aturan 1/2: hasil pengiriman pertama tiap tahap dicatat sekali dan tidak pernah berubah.
 * - Aturan 3: rintangan selesai setelah tindakan dan alasan benar, berapa pun poinnya.
 * - Aturan 4: dua pengiriman keliru berturut-turut → Halte Jeda; pengiriman benar mereset hitungan.
 *   Tidak ada batas percobaan total dan tidak ada pengulangan otomatis dari awal stasiun.
 * - Spesifikasi butir 2: varian terkunci setelah pengiriman pertama.
 * - Spesifikasi butir 4: opsi keliru ditandai sudah dicoba dan tidak dapat dikirim lagi.
 */
export function submitAnswer(station: StationProgress, item: ScorableItem, choiceId: string): SubmitResult {
  if (station.halteJeda !== null) throw new Error('Halte Jeda sedang tampil; tinggalkan dulu sebelum mengirim jawaban')
  if (station.activeObstacleId !== item.id) {
    throw new Error(`Rintangan ${item.id} bukan rintangan aktif (${station.activeObstacleId ?? 'tidak ada'})`)
  }
  const obstacle = station.obstacles[item.id]
  if (!obstacle) throw new Error(`Rintangan ${item.id} tidak ada di stasiun ini`)

  const variant: Variant = item.variant ?? 'utama'
  if (obstacle.variant !== null && obstacle.variant !== variant) {
    throw new Error(`Varian ${item.id} sudah terkunci sebagai "${obstacle.variant}"`)
  }

  const part = currentStage(obstacle)
  if (part === 'done') throw new Error(`Rintangan ${item.id} sudah selesai`)
  const choices = part === 'action' ? item.options : item.reasons
  if (!choices.some((c) => c.id === choiceId)) throw new Error(`Pilihan ${choiceId} tidak ada pada tahap ${part} ${item.id}`)
  const tried = triedChoices(obstacle, part)
  if (tried.includes(choiceId)) throw new Error(`Pilihan ${choiceId} sudah dicoba`)

  const correct = choiceId === (part === 'action' ? item.answerKey : item.reasonKey)
  const firstSubmission = obstacle.firstAttempt[part] === null
  const consecutiveWrong = nextWrongCount(obstacle.consecutiveWrong, correct)
  const halteJeda = shouldTriggerHalteJeda(consecutiveWrong)
  const solvedNow = part === 'reason' && correct

  const updated: ObstacleProgress = {
    ...obstacle,
    variant,
    firstAttempt: firstSubmission ? { ...obstacle.firstAttempt, [part]: correct } : obstacle.firstAttempt,
    actionSolved: obstacle.actionSolved || (part === 'action' && correct),
    reasonSolved: obstacle.reasonSolved || solvedNow,
    triedActions: part === 'action' && !correct ? [...obstacle.triedActions, choiceId] : obstacle.triedActions,
    triedReasons: part === 'reason' && !correct ? [...obstacle.triedReasons, choiceId] : obstacle.triedReasons,
    completed: obstacle.completed || solvedNow,
    consecutiveWrong,
    halteJedaCount: obstacle.halteJedaCount + (halteJeda ? 1 : 0),
  }
  const obstacles = { ...station.obstacles, [item.id]: updated }
  const activeObstacleId = solvedNow ? nextActiveObstacle(station.obstacleOrder, obstacles, item.id) : item.id

  return {
    state: { ...station, obstacles, activeObstacleId, halteJeda: halteJeda ? item.id : null },
    part,
    correct,
    firstSubmission,
    obstacleCompleted: solvedNow,
    halteJeda,
  }
}

/** Rintangan berikutnya setelah `fromId` yang belum selesai, atau null. */
function nextActiveObstacle(
  order: readonly string[],
  obstacles: Record<string, ObstacleProgress>,
  fromId: string,
): string | null {
  for (let i = order.indexOf(fromId) + 1; i < order.length; i++) {
    const id = order[i]!
    if (obstacles[id] && !obstacles[id].completed) return id
  }
  return null
}

/** Indikator peta (Bagian 9): rintangan selesai dari total rintangan stasiun. */
export function obstacleProgressCount(station: StationProgress): { done: number; total: number } {
  const done = station.obstacleOrder.filter((id) => station.obstacles[id]?.completed === true).length
  return { done, total: station.obstacleOrder.length }
}

/** Aturan 3: tiket diberikan setelah semua rintangan stasiun selesai, tanpa skor minimum. */
export function hasTicket(station: StationProgress): boolean {
  return station.mode === 'journey' && station.obstacleOrder.every((id) => station.obstacles[id]?.completed === true)
}
