/**
 * Ringkasan belajar yang dapat diunduh (Bagian 12: “dibaca ulang secara pribadi”).
 * Dibuat di perangkat sebagai teks biasa; tidak ada yang dikirim ke server.
 * Isinya hanya hasil kasus dan rintangan yang layak dibaca ulang. Refleksi pribadi tidak pernah disertakan.
 */
import { evaluationItemsFor, helpContacts } from '@/content'
import type { EvaluationItem } from '@/content/schema'
import { STATION_NUMBERS } from '@/game/constants'
import { compareEvaluations, scoreEvaluation } from '@/game/evaluation'
import { getStation, type JourneyState } from '@/game/journey'
import { stationSummary } from '@/game/summary'
import { DOMAINS, domainLabelKey } from '@/lib/domains'
import { findObstacle } from '@/lib/stations'
import { t } from '@/lib/text'

export const LEARNING_SUMMARY_FILENAME = 'ringkasan-belajar-marai.txt'

/** Rintangan terkait untuk satu ranah, dari butir Cek Akhir (Bagian 11C). */
export function relatedObstacles(items: readonly EvaluationItem[], domain: string): string[] {
  return [...new Set(items.filter((i) => i.domain === domain).flatMap((i) => i.relatedObstacles))]
}

/** Rintangan perjalanan dengan poin < 100 (aturan 10), urut per stasiun. */
export function journeyReread(journey: JourneyState): string[] {
  return STATION_NUMBERS.flatMap((n) => {
    const s = getStation(journey, n)
    return s ? stationSummary(s).reread : []
  })
}

const obstacleLine = (id: string) => `- ${id}, ${findObstacle(id)?.obstacle.title ?? ''}`

export function buildLearningSummary(journey: JourneyState): string {
  if (!journey.cekAkhir) throw new Error('Ringkasan belajar tersedia setelah Cek Akhir')
  const awalItems = evaluationItemsFor(journey.cekAwal)
  const akhirItems = evaluationItemsFor(journey.cekAkhir)
  const awal = scoreEvaluation(journey.cekAwal, awalItems)
  const akhir = scoreEvaluation(journey.cekAkhir, akhirItems)
  const rows = compareEvaluations(DOMAINS, awal, akhir)
  const reread = journeyReread(journey)

  const lines: string[] = [
    t('download.heading'),
    '',
    t('results.total', { awal: awal.correct, totalAwal: awal.total, akhir: akhir.correct, totalAkhir: akhir.total }),
    t('results.note'),
    '',
    t('results.byDomain'),
  ]
  for (const row of rows) {
    lines.push(
      '',
      `${t(domainLabelKey(row.domain))}: ${t('results.domainRow', {
        awal: row.awal.correct,
        totalAwal: row.awal.total,
        akhir: row.akhir.correct,
        totalAkhir: row.akhir.total,
      })}`,
      row.allCorrect ? t('results.allCorrect') : t('results.learnAgain'),
    )
    if (!row.allCorrect) {
      const related = relatedObstacles(akhirItems, row.domain)
      if (related.length > 0) lines.push(t('results.related'), ...related.map(obstacleLine))
    }
  }
  lines.push('', t('results.journeyReread'))
  if (reread.length === 0) lines.push(t('results.journeyAllClear'))
  else lines.push(...reread.map(obstacleLine))

  lines.push('', t('download.help'))
  for (const c of helpContacts) {
    lines.push(`- ${c.name}: ${c.channels.map((ch) => ch.label ?? ch.value).join(', ')}`)
  }
  lines.push('', t('download.privacy'))
  return lines.join('\n') + '\n'
}
