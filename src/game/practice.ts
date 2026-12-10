import { createStationProgress } from './progress'
import type { StationProgress } from './types'

/**
 * Latihan ulang stasiun secara sukarela (aturan 2 dan 7; spesifikasi butir 12).
 *
 * Latihan adalah salinan baru yang terpisah dari perjalanan: perjalanan tidak disentuh,
 * sehingga poin, bintang, tiket, dan rekomendasi tidak berubah. Halte Jeda tetap muncul.
 * Hasil latihan hanya ditampilkan di akhir latihan dan tidak boleh disimpan.
 */
export function createPracticeRun(journey: StationProgress): StationProgress {
  if (journey.mode !== 'journey') throw new Error('Latihan hanya dapat dibuat dari perjalanan')
  return createStationProgress(journey.station, journey.obstacleOrder, 'practice')
}

export interface PracticeSummary {
  /** Rintangan dengan tindakan dan alasan benar pada percobaan pertama. */
  firstTryCorrect: number
  total: number
  finished: boolean
}

/** “Latihan: 2 dari 3 rintangan benar pada percobaan pertama.” */
export function practiceSummary(run: StationProgress): PracticeSummary {
  if (run.mode !== 'practice') throw new Error('Ringkasan latihan hanya untuk latihan')
  const list = run.obstacleOrder.map((id) => run.obstacles[id]!)
  return {
    firstTryCorrect: list.filter((o) => o.firstAttempt.action === true && o.firstAttempt.reason === true).length,
    total: list.length,
    finished: list.every((o) => o.completed),
  }
}
