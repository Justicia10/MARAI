/**
 * Titik masuk konten: memuat dan memvalidasi semua file JSON dengan zod.
 * Komponen dan logika mengambil konten dari sini, bukan langsung dari JSON.
 */
import s1Json from './stations/s1.json'
import s2Json from './stations/s2.json'
import s3Json from './stations/s3.json'
import s4Json from './stations/s4.json'
import setAJson from './evaluation/set-a.json'
import setBJson from './evaluation/set-b.json'
import configJson from './config.json'
import charactersJson from './characters.json'
import helpContactsJson from './help-contacts.json'
import uiTextJson from './ui-text.json'
import referencesJson from './references.json'
import libraryJson from './library.json'
import placesJson from './places.json'
import storyEventsJson from './story-events.json'
import illustrationsJson from './illustrations.json'
import {
  charactersSchema,
  contentConfigSchema,
  evaluationSetFileSchema,
  helpContactsFileSchema,
  libraryFileSchema,
  placesFileSchema,
  storyEventsFileSchema,
  illustrationsFileSchema,
  referencesFileSchema,
  stationFileSchema,
  uiTextSchema,
  type Activity,
  type Characters,
  type EvaluationItem,
  type Obstacle,
} from './schema'

export const stations = [s1Json, s2Json, s3Json, s4Json].map((s) => stationFileSchema.parse(s))
export const evaluationSetA = evaluationSetFileSchema.parse(setAJson)
export const evaluationSetB = evaluationSetFileSchema.parse(setBJson)
export const contentConfig = contentConfigSchema.parse(configJson)
export const characters = charactersSchema.parse(charactersJson)
export const helpContacts = helpContactsFileSchema.parse(helpContactsJson).contacts
export const uiText = uiTextSchema.parse(uiTextJson)
export const references = referencesFileSchema.parse(referencesJson).references
export const library = libraryFileSchema.parse(libraryJson)
export const places = placesFileSchema.parse(placesJson)
/** Isi adegan peristiwa cerita. Peristiwa tanpa isi belum tersedia di prototipe. */
export const storyEvents = storyEventsFileSchema.parse(storyEventsJson).events
export const illustrations = illustrationsFileSchema.parse(illustrationsJson).slots

export type Variant = 'utama' | 'ringan'

/** Konten yang dimainkan untuk satu varian rintangan (spesifikasi butir 2). */
export interface PlayableObstacle {
  id: string
  variant: Variant
  title: string
  case: string
  question: string
  options: Obstacle['options']
  answerKey: string
  reasons: Obstacle['reasons']
  reasonKey: string
  explanation: string
  /** Solusi varian ringan bila ada; selain itu solusi rintangan. */
  solution: string
  /** Dipakai bersama kedua varian. */
  values: string[]
  halteCard: Obstacle['halteCard']
  sources: number[]
  /** Dipakai bersama kedua varian (tidak bergantung pada kasus). */
  materialCards: NonNullable<Obstacle['materialCards']>
  /** Aktivitas pendukung hanya untuk kasus utama, karena isinya merujuk kasus itu. */
  supportActivity: string | undefined
  activities: Activity[]
}

export function getPlayableObstacle(obstacle: Obstacle, variant: Variant): PlayableObstacle {
  const shared = {
    id: obstacle.id,
    values: obstacle.values,
    halteCard: obstacle.halteCard,
    sources: obstacle.sources,
    materialCards: obstacle.materialCards ?? [],
  }
  if (variant === 'ringan') {
    const v = obstacle.lightVariant
    if (!v) throw new Error(`Rintangan ${obstacle.id} tidak punya varian ringan`)
    return {
      ...shared,
      variant,
      title: v.title,
      case: v.case,
      question: v.question,
      options: v.options,
      answerKey: v.answerKey,
      reasons: v.reasons,
      reasonKey: v.reasonKey,
      explanation: v.explanation,
      solution: v.solution ?? obstacle.solution,
      supportActivity: undefined,
      activities: [],
    }
  }
  return {
    ...shared,
    variant,
    title: obstacle.title,
    case: obstacle.case,
    question: obstacle.question,
    options: obstacle.options,
    answerKey: obstacle.answerKey,
    reasons: obstacle.reasons,
    reasonKey: obstacle.reasonKey,
    explanation: obstacle.explanation,
    solution: obstacle.solution,
    supportActivity: obstacle.supportActivity,
    activities: obstacle.activity === undefined ? [] : Array.isArray(obstacle.activity) ? obstacle.activity : [obstacle.activity],
  }
}

/** Butir Cek Awal yang dipakai, sesuai urutan di config.json (spesifikasi butir 1). */
export function selectEvaluationItems(items: readonly EvaluationItem[], ids: readonly string[]): EvaluationItem[] {
  return ids.map((id) => {
    const item = items.find((i) => i.id === id)
    if (!item) throw new Error(`Butir evaluasi ${id} tidak ditemukan`)
    return item
  })
}

export const cekAwalItems = selectEvaluationItems(evaluationSetA.items, contentConfig.cekAwalItems)
export const cekAkhirItems = selectEvaluationItems(evaluationSetB.items, contentConfig.cekAkhirItems)

/** ID butir yang dipakai per set, dari config.json. */
export const evaluationItemIds: Record<'A' | 'B', readonly string[]> = {
  A: contentConfig.cekAwalItems,
  B: contentConfig.cekAkhirItems,
}

/**
 * Butir untuk satu evaluasi, sesuai set dan daftar ID yang tersimpan di catatannya.
 * Simpanan lama tetap memakai daftar kasusnya sendiri meski config.json berubah.
 */
export function evaluationItemsFor(run: { set: 'A' | 'B'; itemIds: readonly string[] }): EvaluationItem[] {
  return selectEvaluationItems(run.set === 'A' ? evaluationSetA.items : evaluationSetB.items, run.itemIds)
}

/** Mengganti token {namaP}/{namaL} dengan nama karakter. */
export function fillCharacterNames(text: string, names: Characters = characters): string {
  return text.replace(/\{(namaP|namaL)\}/g, (_, key: 'namaP' | 'namaL') => names[key])
}
