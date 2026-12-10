/**
 * Titik lanjut perjalanan untuk tombol “Lanjutkan perjalanan” (aturan 11).
 * Fungsi murni: hanya membaca state.
 */
import { getStation, isCekAwalDone, type JourneyState } from '@/game/journey'
import { hasTicket } from '@/game/progress'

export type ResumeTarget =
  | { to: '/cek-awal' }
  | { to: '/peta' }
  | { to: '/rintangan/$id'; id: string }

export function resumeTarget(journey: JourneyState): ResumeTarget {
  if (!isCekAwalDone(journey)) return { to: '/cek-awal' }
  if (journey.position !== 'harapan') {
    const station = getStation(journey, journey.position)
    if (station && !hasTicket(station) && station.activeObstacleId) {
      return { to: '/rintangan/$id', id: station.activeObstacleId }
    }
  }
  return { to: '/peta' }
}
