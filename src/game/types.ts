/** Tahap dalam satu rintangan: tindakan dulu, lalu alasan (spesifikasi butir 4). */
export type Part = 'action' | 'reason'
export type Stage = Part | 'done'

/** Varian kasus: utama, atau ringan untuk topik sensitif (spesifikasi butir 2). */
export type Variant = 'utama' | 'ringan'

/** Data minimum dari konten yang dibutuhkan logika untuk menilai jawaban. */
export interface ScorableItem {
  id: string
  /** Varian konten yang sedang dimainkan; tanpa nilai berarti 'utama'. */
  variant?: Variant
  answerKey: string
  reasonKey: string
  options: readonly { id: string }[]
  reasons: readonly { id: string }[]
}

/**
 * Catatan pengiriman pertama tiap tahap. null = tahap itu belum pernah dikirim.
 * Sekali terisi, tidak pernah berubah (aturan 2).
 */
export interface FirstAttempt {
  action: boolean | null
  reason: boolean | null
}

export interface ObstacleProgress {
  id: string
  firstAttempt: FirstAttempt
  /** Pernah selesai (tindakan dan alasan benar). */
  completed: boolean
  /** Varian yang dimainkan; terkunci setelah pengiriman pertama. */
  variant: Variant | null
  actionSolved: boolean
  reasonSolved: boolean
  /** Opsi yang sudah dicoba dan keliru; dinonaktifkan di UI (“Sudah dicoba”). */
  triedActions: string[]
  triedReasons: string[]
  /** Pengiriman keliru berturut-turut pada rintangan ini (aturan 4). */
  consecutiveWrong: number
  /** Berapa kali Halte Jeda muncul, termasuk yang dilewati (spesifikasi butir 7). */
  halteJedaCount: number
}

/**
 * 'journey' = perjalanan yang dicatat. 'practice' = latihan ulang sukarela;
 * hasilnya hanya ditampilkan dan tidak pernah disimpan (spesifikasi butir 12).
 */
export type RunMode = 'journey' | 'practice'

export interface StationProgress {
  station: number
  mode: RunMode
  /** Urutan rintangan sesuai konten, mis. ["S1-R1", "S1-R2", "S1-R3"]. */
  obstacleOrder: string[]
  obstacles: Record<string, ObstacleProgress>
  /** Posisi pemain: rintangan aktif, atau null bila semua sudah selesai. */
  activeObstacleId: string | null
  /** Halte Jeda yang sedang tampil (ID rintangan aktif), atau null. */
  halteJeda: string | null
}
