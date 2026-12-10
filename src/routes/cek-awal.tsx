import { Link, Navigate, createFileRoute } from '@tanstack/react-router'
import { EvaluationCase } from '@/components/EvaluationCase'
import { buttonClass } from '@/components/ui/button'
import { Illustration } from '@/components/Illustration'
import { PageHeading } from '@/components/ui/PageHeading'
import { evaluationItemsFor } from '@/content'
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

  const items = evaluationItemsFor(journey.cekAwal)
  const index = items.findIndex((i) => i.id === nextId)
  const item = items[index]!
  const isFirst = Object.keys(journey.cekAwal.answers).length === 0

  return (
    <EvaluationCase
      key={item.id}
      title={t('cekAwal.title')}
      item={item}
      index={index}
      total={items.length}
      intro={isFirst ? t('cekAwal.intro', { total: items.length }) : undefined}
      onSubmit={(answer) => save(answerCekAwal(journey, item, answer))}
    />
  )
}
