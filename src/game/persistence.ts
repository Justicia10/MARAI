/**
 * Serialisasi dan migrasi kemajuan (CLAUDE.md › Privasi dan keamanan; aturan 11).
 * Fungsi murni: tidak menyentuh localStorage (lihat src/lib/storage.ts).
 *
 * Privasi: hanya field di skema ini yang pernah disimpan. Skema bersifat strict dan
 * hanya menerima kemajuan mode 'journey', sehingga latihan ulang, refleksi, dan data
 * lain tidak dapat ikut tersimpan.
 */
import { z } from 'zod'
import { JOURNEY_SCHEMA_VERSION, type JourneyState } from './journey'
import { STORY_EVENT_IDS } from './storyEvents'

export const STORAGE_KEY = 'marai:progress:v1'

const choiceId = z.string().min(1).max(4)
const obstacleId = z.string().regex(/^S[1-4]-R[1-4]$/)

const obstacleProgressSchema = z.strictObject({
  id: obstacleId,
  firstAttempt: z.strictObject({ action: z.boolean().nullable(), reason: z.boolean().nullable() }),
  completed: z.boolean(),
  variant: z.enum(['utama', 'ringan']).nullable(),
  actionSolved: z.boolean(),
  reasonSolved: z.boolean(),
  triedActions: z.array(choiceId),
  triedReasons: z.array(choiceId),
  consecutiveWrong: z.number().int().min(0),
  halteJedaCount: z.number().int().min(0),
})

const stationProgressSchema = z.strictObject({
  station: z.number().int().min(1).max(4),
  mode: z.literal('journey'),
  obstacleOrder: z.array(obstacleId).min(1),
  obstacles: z.record(obstacleId, obstacleProgressSchema),
  activeObstacleId: obstacleId.nullable(),
  halteJeda: obstacleId.nullable(),
})

const evaluationRunSchema = z.strictObject({
  phase: z.enum(['cek-awal', 'cek-akhir']),
  set: z.enum(['A', 'B']),
  itemIds: z.array(z.string().regex(/^[AB][1-6]\.[12]$/)).min(1),
  answers: z.record(z.string(), z.strictObject({ action: choiceId, reason: choiceId })),
})

const storyEventId = z.enum(STORY_EVENT_IDS)

export const journeyStateSchema = z.strictObject({
  schemaVersion: z.literal(JOURNEY_SCHEMA_VERSION),
  cekAwal: evaluationRunSchema,
  stations: z.strictObject({
    '1': stationProgressSchema.optional(),
    '2': stationProgressSchema.optional(),
    '3': stationProgressSchema.optional(),
    '4': stationProgressSchema.optional(),
  }),
  position: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal('harapan')]),
  storyEventsSeen: z.array(storyEventId),
  storyEventQueue: z.array(storyEventId),
  cekAkhir: evaluationRunSchema.nullable(),
  badgeEarned: z.boolean(),
})

/** Ubah state menjadi teks JSON. Melempar galat bila state memuat data di luar skema. */
export function serializeJourney(journey: JourneyState): string {
  return JSON.stringify(journeyStateSchema.parse(journey))
}

/**
 * Migrasi per versi skema. Kunci: versi asal; nilai: fungsi ke versi berikutnya.
 * Tambahkan entri di sini setiap kali JOURNEY_SCHEMA_VERSION naik.
 */
const MIGRATIONS: Record<number, (data: Record<string, unknown>) => Record<string, unknown>> = {
  // v1 → v2: Stasiun Harapan (Cek Akhir dan lencana). Kemajuan lama tetap utuh.
  1: (data) => ({ ...data, schemaVersion: 2, cekAkhir: null, badgeEarned: false }),
}

/**
 * Baca teks tersimpan menjadi state yang valid, termasuk menjalankan migrasi.
 * Mengembalikan null bila teks rusak, versinya tidak dikenal, atau tidak lolos skema;
 * pemanggil lalu menawarkan perjalanan baru alih-alih membuat aplikasi gagal dimuat.
 */
export function parseStoredJourney(raw: string | null): JourneyState | null {
  if (raw === null) return null
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    return null
  }
  if (typeof data !== 'object' || data === null) return null
  let current = data as Record<string, unknown>
  let version = current.schemaVersion
  while (typeof version === 'number' && version < JOURNEY_SCHEMA_VERSION) {
    const migrate = MIGRATIONS[version]
    if (!migrate) return null
    current = migrate(current)
    version = current.schemaVersion
  }
  const parsed = journeyStateSchema.safeParse(current)
  return parsed.success ? (parsed.data as JourneyState) : null
}
