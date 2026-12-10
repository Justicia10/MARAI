/** Aturan mekanisme 1 (CLAUDE.md) · Bagian 8 dokumen konsep. */
export const POINTS_ACTION = 60
export const POINTS_REASON = 40
export const POINTS_PER_OBSTACLE = POINTS_ACTION + POINTS_REASON

/** Jumlah rintangan per stasiun: 3/3/3/4 (Bagian 6 dan 14C). */
export const STATION_OBSTACLE_COUNTS = { 1: 3, 2: 3, 3: 3, 4: 4 } as const
export type StationNumber = keyof typeof STATION_OBSTACLE_COUNTS

/** Aturan mekanisme 4: dua pengiriman keliru berturut-turut memunculkan Halte Jeda. */
export const HALTE_JEDA_THRESHOLD = 2

/** Nomor stasiun berurutan sesuai peta (Garut → Bandung → Cianjur → Sukabumi). */
export const STATION_NUMBERS = [1, 2, 3, 4] as const

/** Aturan 8: Stasiun Harapan terbuka setelah empat tiket. */
export const TICKETS_FOR_HARAPAN = STATION_NUMBERS.length
