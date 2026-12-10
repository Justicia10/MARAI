/** Akses konten stasiun untuk layar. Konten tetap hanya ada di src/content. */
import { places, stations } from '@/content'
import { STATION_NUMBERS, type StationNumber } from '@/game/constants'

export function stationContent(n: number) {
  return stations.find((s) => s.station === n)
}

export function stationPlace(n: number) {
  return places.stations.find((p) => p.station === n)
}

export function findObstacle(id: string) {
  for (const s of stations) {
    const o = s.obstacles.find((x) => x.id === id)
    if (o) return { station: s, obstacle: o }
  }
  return undefined
}

export function parseStationNumber(raw: string): StationNumber | null {
  const n = Number(raw)
  return (STATION_NUMBERS as readonly number[]).includes(n) ? (n as StationNumber) : null
}
