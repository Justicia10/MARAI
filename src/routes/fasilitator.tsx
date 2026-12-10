import { createFileRoute } from '@tanstack/react-router'
import { Users } from 'lucide-react'
import { useId, useState } from 'react'
import { TextExport } from '@/components/TextExport'
import { buttonClass } from '@/components/ui/button'
import { PageHeading } from '@/components/ui/PageHeading'
import { aggregateReports, parseCodes, type GroupReport } from '@/game/facilitator'
import { domainLabelKey } from '@/lib/domains'
import { FACILITATOR_REPORT_FILENAME, buildFacilitatorReport, obstacleLabel } from '@/lib/facilitatorReport'
import { t } from '@/lib/text'

export const Route = createFileRoute('/fasilitator')({ component: Fasilitator })

/**
 * Laporan fasilitator agregat dan anonim (Bagian 12 dan 14B), tanpa server: kode peserta ditempel,
 * dihitung di perangkat ini, dan hilang saat halaman ditutup. Tidak ada yang disimpan atau dikirim.
 */
function Fasilitator() {
  const fieldId = useId()
  const [text, setText] = useState('')
  const [result, setResult] = useState<{ report: GroupReport; invalid: number } | null>(null)

  const run = () => {
    const { reports, invalid } = parseCodes(text)
    setResult({ report: aggregateReports(reports), invalid })
  }
  const clear = () => {
    setText('')
    setResult(null)
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <PageHeading>{t('facilitator.title')}</PageHeading>
        <p>{t('facilitator.intro')}</p>
      </div>
      <section aria-labelledby="cara" className="space-y-2 rounded-2xl bg-sky p-4">
        <h2 id="cara" className="text-lg font-extrabold">
          {t('facilitator.howTitle')}
        </h2>
        <ol className="list-decimal space-y-1 pl-5">
          <li>{t('facilitator.how1')}</li>
          <li>{t('facilitator.how2')}</li>
          <li>{t('facilitator.how3')}</li>
        </ol>
        <p className="text-sm">{t('facilitator.privacy')}</p>
      </section>

      <div className="space-y-2">
        <label htmlFor={fieldId} className="block font-extrabold">
          {t('facilitator.inputLabel')}
        </label>
        <p className="text-sm text-ink-soft" id={`${fieldId}-hint`}>
          {t('facilitator.inputHint')}
        </p>
        <textarea
          id={fieldId}
          aria-describedby={`${fieldId}-hint`}
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={6}
          spellCheck={false}
          autoComplete="off"
          className="w-full rounded-2xl border-2 border-ink p-3 font-mono"
        />
        <div className="flex flex-col gap-2 sm:flex-row">
          <button type="button" className={buttonClass('primary')} onClick={run}>
            {t('facilitator.run')}
          </button>
          <button type="button" className={buttonClass('quiet')} onClick={clear}>
            {t('facilitator.clear')}
          </button>
        </div>
      </div>

      <div aria-live="polite">{result && <GroupResult report={result.report} invalid={result.invalid} />}</div>
    </div>
  )
}

function GroupResult({ report, invalid }: { report: GroupReport; invalid: number }) {
  return (
    <section aria-labelledby="laporan" className="space-y-4">
      <h2 id="laporan" className="flex items-center gap-2 text-xl font-extrabold">
        <Users aria-hidden className="size-5" />
        {t('facilitator.reportTitle')}
      </h2>
      {invalid > 0 && <p className="rounded-2xl bg-butter p-3">{t('facilitator.invalid', { jumlah: invalid })}</p>}
      {report.status === 'kurang' ? (
        <p className="rounded-2xl bg-butter p-3">
          {t('facilitator.tooFew', { jumlah: report.participants, kurang: report.needed })}
        </p>
      ) : (
        <>
          <p className="font-bold">{t('facilitator.participants', { jumlah: report.participants })}</p>
          <p className="rounded-2xl bg-sky p-3">{t('facilitator.note')}</p>
          <h3 className="font-extrabold">{t('facilitator.byDomain')}</h3>
          <ul className="space-y-2">
            {report.domains.map((d) => (
              <li key={d.domain} className="rounded-2xl border-2 border-sky-deep bg-paper ledge-sky p-3">
                <span className="block font-extrabold">{t(domainLabelKey(d.domain))}</span>
                {t('facilitator.domainRow', {
                  awal: d.awal.correct,
                  totalAwal: d.awal.total,
                  akhir: d.akhir.correct,
                  totalAkhir: d.akhir.total,
                })}
              </li>
            ))}
          </ul>
          {report.withoutAwal > 0 && <p className="text-sm">{t('facilitator.withoutAwal', { jumlah: report.withoutAwal })}</p>}
          <h3 className="font-extrabold">{t('facilitator.discuss')}</h3>
          {report.obstacles.length === 0 ? (
            <p>{t('facilitator.discussNone')}</p>
          ) : (
            <ul className="space-y-1">
              {report.obstacles.map((o) => (
                <li key={o.id} className="rounded-xl bg-blush px-3 py-2">
                  <span className="font-bold">{obstacleLabel(o.id)}</span>: {t('facilitator.obstacleRow', { jumlah: o.participants })}
                </li>
              ))}
            </ul>
          )}
          <TextExport
            filename={FACILITATOR_REPORT_FILENAME}
            build={() => buildFacilitatorReport(report)}
            downloadLabel={t('facilitator.download')}
            copyLabel={t('facilitator.copy')}
          />
        </>
      )}
    </section>
  )
}
