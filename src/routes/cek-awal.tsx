import { Link, Navigate, createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { ChoiceGroup } from '@/components/ChoiceGroup'
import { buttonClass } from '@/components/ui/button'
import { Illustration } from '@/components/Illustration'
import { PageHeading } from '@/components/ui/PageHeading'
import { cekAwalItems } from '@/content'
import { nextEvaluationItemId } from '@/game/evaluation'
import { answerCekAwal } from '@/game/journey'
import { t } from '@/lib/text'
import { useJourney } from '@/state/journey'

export const Route = createFileRoute('/cek-awal')({ component: CekAwal })

/**
 * Cek Awal (aturan 9; spesifikasi butir 1 dan 4): setiap kasus dijawab satu kali,
 * tindakan dan alasan sama-sama wajib, tanpa umpan balik per kasus.
 */
function CekAwal() {
  const { journey, save } = useJourney()
  const [action, setAction] = useState<string | null>(null)
  const [reason, setReason] = useState<string | null>(null)
  const [hint, setHint] = useState(false)

  if (!journey) return <Navigate to="/" />

  const nextId = nextEvaluationItemId(journey.cekAwal)
  if (nextId === null) {
    return (
      <div className="space-y-4">
        <Illustration slot="a14-cek-awal" className="w-32 rounded-2xl" />
        <PageHeading>{t('cekAwal.doneTitle')}</PageHeading>
        <p>{t('cekAwal.doneBody')}</p>
        <Link to="/peta" className={buttonClass('primary')}>
          {t('station.toMap')}
        </Link>
      </div>
    )
  }

  const index = cekAwalItems.findIndex((i) => i.id === nextId)
  const item = cekAwalItems[index]!
  const isFirst = Object.keys(journey.cekAwal.answers).length === 0

  const submit = () => {
    if (!action || !reason) {
      setHint(true)
      return
    }
    save(answerCekAwal(journey, item, { action, reason }))
    setAction(null)
    setReason(null)
    setHint(false)
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <PageHeading key={item.id}>{t('cekAwal.title')}</PageHeading>
        <p className="font-bold text-ink-soft">{t('cekAwal.progress', { nomor: index + 1, total: cekAwalItems.length })}</p>
        <div
          className="h-2 overflow-hidden rounded-full bg-sky"
          role="progressbar"
          aria-label={t('cekAwal.title')}
          aria-valuemin={0}
          aria-valuemax={cekAwalItems.length}
          aria-valuenow={index}
        >
          <div className="h-full rounded-full bg-berry" style={{ width: `${(index / cekAwalItems.length) * 100}%` }} />
        </div>
      </div>
      {isFirst && <p className="rounded-2xl bg-sky p-4">{t('cekAwal.intro')}</p>}

      <p className="rounded-2xl border-2 border-blush-deep bg-blush p-4 text-lg">{item.case}</p>

      <form
        className="space-y-6"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <ChoiceGroup name={`aksi-${item.id}`} legend={t('cekAwal.action')} choices={item.options} value={action} onChange={setAction} />
        <ChoiceGroup
          name={`alasan-${item.id}`}
          legend={t('cekAwal.reason')}
          choices={item.reasons}
          value={reason}
          onChange={setReason}
        />
        {hint && (
          <p role="alert" className="font-bold text-notyet">
            {t('cekAwal.needBoth')}
          </p>
        )}
        <button type="submit" className={buttonClass('primary')}>
          {t('cekAwal.submit')}
        </button>
      </form>
    </div>
  )
}
