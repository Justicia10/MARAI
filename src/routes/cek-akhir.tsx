import { Link, Navigate, createFileRoute } from '@tanstack/react-router'
import { EvaluationCase } from '@/components/EvaluationCase'
import { buttonClass } from '@/components/ui/button'
import { PageHeading } from '@/components/ui/PageHeading'
import { evaluationItemsFor } from '@/content'
import { nextEvaluationItemId } from '@/game/evaluation'
import { answerCekAkhir } from '@/game/journey'
import { t } from '@/lib/text'
import { useJourney } from '@/state/journey'

export const Route = createFileRoute('/cek-akhir')({ component: CekAkhir })

/**
 * Cek Akhir di Stasiun Harapan (aturan 9; Bagian 11): sama seperti Cek Awal, dijawab satu kali
 * tanpa umpan balik per kasus. Pembahasan dibuka setelah semua kasus dijawab (/hasil).
 */
function CekAkhir() {
  const { journey, save } = useJourney()
  if (!journey) return <Navigate to="/" />
  const run = journey.cekAkhir
  if (journey.position !== 'harapan' || !run) return <Navigate to={journey.position === 'harapan' ? '/harapan' : '/peta'} />

  const nextId = nextEvaluationItemId(run)
  if (nextId === null) {
    return (
      <div className="space-y-4">
        <PageHeading>{t('cekAkhir.doneTitle')}</PageHeading>
        <p>{t('cekAkhir.doneBody')}</p>
        <Link to="/hasil" className={buttonClass('primary')}>
          {t('harapan.seeResults')}
        </Link>
      </div>
    )
  }

  const items = evaluationItemsFor(run)
  const index = items.findIndex((i) => i.id === nextId)
  const item = items[index]!
  const isFirst = Object.keys(run.answers).length === 0

  return (
    <EvaluationCase
      key={item.id}
      title={t('cekAkhir.title')}
      item={item}
      index={index}
      total={items.length}
      intro={isFirst ? t('cekAkhir.intro', { total: items.length }) : undefined}
      onSubmit={(answer) => save(answerCekAkhir(journey, item, answer))}
    />
  )
}
