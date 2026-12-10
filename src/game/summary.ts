/**
 * Ringkasan stasiun (aturan 10; Bagian 8 dan 9 butir 3).
 * Poin hanya dipakai sebagai Catatan Pemahaman Awal untuk rekomendasi materi.
 */
import { POINTS_PER_OBSTACLE } from './constants'
import { hasTicket } from './progress'
import { maxStationPoints, obstaclePoints, stationPoints } from './scoring'
import type { StationProgress } from './types'

export interface StationSummary {
  station: number
  points: number
  maxPoints: number
  /** Satu bintang pemahaman per rintangan selesai. */
  stars: number
  totalObstacles: number
  /** Rintangan dengan poin < 100, ditandai “layak dibaca ulang”. */
  reread: string[]
  /** Semua rintangan tepat sejak percobaan pertama. */
  allClear: boolean
  ticket: boolean
}

export function obstacleNeedsReread(points: number): boolean {
  return points < POINTS_PER_OBSTACLE
}

export function stationSummary(station: StationProgress): StationSummary {
  const obstacles = station.obstacleOrder.map((id) => station.obstacles[id]!)
  const reread = obstacles.filter((o) => obstacleNeedsReread(obstaclePoints(o.firstAttempt))).map((o) => o.id)
  return {
    station: station.station,
    points: stationPoints(station),
    maxPoints: maxStationPoints(obstacles.length),
    stars: obstacles.filter((o) => o.completed).length,
    totalObstacles: obstacles.length,
    reread,
    allClear: reread.length === 0,
    ticket: hasTicket(station),
  }
}

/** Total bintang pemahaman di semua stasiun (maks. 13). */
export function totalStars(stations: readonly StationProgress[]): number {
  return stations.reduce((sum, s) => sum + stationSummary(s).stars, 0)
}
