import { POINTS_ACTION, POINTS_PER_OBSTACLE, POINTS_REASON, STATION_OBSTACLE_COUNTS } from './constants'
import type { FirstAttempt, StationProgress } from './types'

/**
 * Aturan 1: tindakan 60 + alasan 40, hanya dari pengiriman pertama tiap bagian.
 * Bagian yang keliru (atau belum dikirim) bernilai 0; perbaikan tidak menambah poin.
 */
export function obstaclePoints(first: FirstAttempt): number {
  return (first.action === true ? POINTS_ACTION : 0) + (first.reason === true ? POINTS_REASON : 0)
}

export function stationPoints(station: StationProgress): number {
  return station.obstacleOrder.reduce((sum, id) => {
    const o = station.obstacles[id]
    return sum + (o ? obstaclePoints(o.firstAttempt) : 0)
  }, 0)
}

export function maxStationPoints(obstacleCount: number): number {
  return obstacleCount * POINTS_PER_OBSTACLE
}

/** Maksimum per stasiun: 300/300/300/400. */
export const MAX_POINTS_BY_STATION = Object.fromEntries(
  Object.entries(STATION_OBSTACLE_COUNTS).map(([s, n]) => [s, maxStationPoints(n)]),
) as Record<keyof typeof STATION_OBSTACLE_COUNTS, number>

/** Total maksimum perjalanan: 1.300. */
export const MAX_TOTAL_POINTS = Object.values(MAX_POINTS_BY_STATION).reduce((a, b) => a + b, 0)
