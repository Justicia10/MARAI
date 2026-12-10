import { HALTE_JEDA_THRESHOLD } from './constants'
import type { StationProgress } from './types'

/**
 * Aturan 4: hitungan keliru berturut-turut. Pengiriman benar mereset hitungan;
 * pengiriman keliru menambahnya. Halte Jeda muncul saat hitungan mencapai ambang.
 */
export function nextWrongCount(current: number, correct: boolean): number {
  return correct ? 0 : current + 1
}

export function shouldTriggerHalteJeda(consecutiveWrong: number): boolean {
  return consecutiveWrong >= HALTE_JEDA_THRESHOLD
}

/** 'coba-lagi' setelah membaca kartu materi; 'lewati' langsung kembali (aturan 5). */
export type HalteJedaExit = 'coba-lagi' | 'lewati'

/**
 * Meninggalkan Halte Jeda dan kembali ke tahap yang sama pada rintangan aktif.
 * - Hitungan keliru direset, juga saat dilewati (aturan 4; spesifikasi butir 7).
 * - Poin, status, posisi, tahap, dan opsi yang sudah dicoba tidak berubah (aturan 5; spesifikasi butir 4).
 * Kedua cara keluar menghasilkan state yang sama; perbedaannya hanya di tampilan.
 */
export function leaveHalteJeda(station: StationProgress, exit: HalteJedaExit): StationProgress {
  void exit
  const id = station.halteJeda
  if (id === null) throw new Error('Tidak ada Halte Jeda yang sedang tampil')
  const obstacle = station.obstacles[id]
  if (!obstacle) throw new Error(`Rintangan ${id} tidak ditemukan`)
  return {
    ...station,
    halteJeda: null,
    obstacles: { ...station.obstacles, [id]: { ...obstacle, consecutiveWrong: 0 } },
  }
}
