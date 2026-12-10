/** Teks laporan kelompok untuk fasilitator (Bagian 12 dan 14B). Dibuat di perangkat, tidak disimpan. */
import type { GroupReport } from '@/game/facilitator'
import { domainLabelKey } from '@/lib/domains'
import { findObstacle } from '@/lib/stations'
import { t } from '@/lib/text'

export const FACILITATOR_REPORT_FILENAME = 'laporan-kelompok-marai.txt'

export function obstacleLabel(id: string): string {
  return `${id}, ${findObstacle(id)?.obstacle.title ?? ''}`
}

export function buildFacilitatorReport(report: Extract<GroupReport, { status: 'siap-dibaca' }>): string {
  const lines = [
    t('facilitator.reportHeading'),
    '',
    t('facilitator.participants', { jumlah: report.participants }),
    t('facilitator.note'),
    '',
    t('facilitator.byDomain'),
  ]
  for (const d of report.domains) {
    lines.push(
      `- ${t(domainLabelKey(d.domain))}: ${t('facilitator.domainRow', {
        awal: d.awal.correct,
        totalAwal: d.awal.total,
        akhir: d.akhir.correct,
        totalAkhir: d.akhir.total,
      })}`,
    )
  }
  if (report.withoutAwal > 0) lines.push(t('facilitator.withoutAwal', { jumlah: report.withoutAwal }))
  lines.push('', t('facilitator.discuss'))
  if (report.obstacles.length === 0) lines.push(t('facilitator.discussNone'))
  else for (const o of report.obstacles) lines.push(`- ${obstacleLabel(o.id)}: ${t('facilitator.obstacleRow', { jumlah: o.participants })}`)
  lines.push('', t('facilitator.privacy'))
  return lines.join('\n') + '\n'
}
