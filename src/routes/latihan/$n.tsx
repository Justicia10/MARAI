import { Link, Navigate, createFileRoute } from '@tanstack/react-router'
import { Repeat } from 'lucide-react'
import { useState } from 'react'
import { ObstaclePlay } from '@/components/ObstaclePlay'
import { buttonClass } from '@/components/ui/button'
import { PageHeading } from '@/components/ui/PageHeading'
import { getStation } from '@/game/journey'
import { leaveHalteJeda } from '@/game/halteJeda'
import { createPracticeRun, practiceSummary } from '@/game/practice'
import { hasTicket, submitAnswer } from '@/game/progress'
import type { StationProgress } from '@/game/types'
import { findObstacle, parseStationNumber, stationPlace } from '@/lib/stations'
import { t } from '@/lib/text'
import { useJourney } from '@/state/journey'

export const Route = createFileRoute('/latihan/$n')({ component: Latihan })

/**
 * Latihan ulang stasiun (aturan 2 dan 7; spesifikasi butir 12).
 * State latihan hanya hidup di memori komponen ini dan tidak pernah disimpan;
 * perjalanan, poin, bintang, dan tiket tidak disentuh. Halte Jeda tetap muncul.
 */
function Latihan() {
  const { n: raw } = Route.useParams()
  const { journey } = useJourney()
  const [run, setRun] = useState<StationProgress | null>(null)
  const [viewId, setViewId] = useState<string | null>(null)
  const [showResult, setShowResult] = useState(false)
  // Bertambah setiap latihan dimulai, agar state lokal rintangan ikut direset.
  const [attempt, setAttempt] = useState(0)

  const n = parseStationNumber(raw)
  if (!journey) return <Navigate to="/" />
  if (n === null) return <Navigate to="/peta" />
  const journeyStation = getStation(journey, n)
  // Latihan dibuka setelah stasiun dituntaskan dalam perjalanan.
  if (!journeyStation || !hasTicket(journeyStation)) return <Navigate to="/peta" />
  const place = stationPlace(n)
  const title = t('practice.title', { stasiun: place?.stationName ?? '' })

  const start = () => {
    const fresh = createPracticeRun(journeyStation)
    setRun(fresh)
    setViewId(fresh.activeObstacleId)
    setShowResult(false)
    setAttempt((a) => a + 1)
  }

  const backToSummary = (
    <Link to="/ringkasan/$n" params={{ n: String(n) }} className={buttonClass('quiet')}>
      {t('practice.leave')}
    </Link>
  )

  if (!run || !viewId) {
    return (
      <div className="space-y-5">
        <PageHeading>{title}</PageHeading>
        <p className="rounded-2xl bg-sky p-4">{t('practice.note')}</p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button type="button" className={buttonClass('primary')} onClick={start}>
            <Repeat aria-hidden className="size-4" />
            {t('practice.start')}
          </button>
          {backToSummary}
        </div>
      </div>
    )
  }

  if (showResult) {
    const result = practiceSummary(run)
    return (
      <div className="space-y-5">
        <PageHeading>{title}</PageHeading>
        <p className="rounded-2xl bg-butter p-4 text-lg font-bold">
          {t('practice.result', { benar: result.firstTryCorrect, total: result.total })}
        </p>
        <p className="text-sm text-ink-soft">{t('practice.note')}</p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button type="button" className={buttonClass('secondary')} onClick={start}>
            <Repeat aria-hidden className="size-4" />
            {t('practice.again')}
          </button>
          <Link to="/ringkasan/$n" params={{ n: String(n) }} className={buttonClass('primary')}>
            {t('practice.leave')}
          </Link>
        </div>
      </div>
    )
  }

  const obstacle = findObstacle(viewId)?.obstacle
  if (!obstacle) return <Navigate to="/peta" />
  const index = run.obstacleOrder.indexOf(viewId)
  const nextId = run.activeObstacleId

  return (
    <ObstaclePlay
      key={`${attempt}-${viewId}`}
      station={run}
      obstacle={obstacle}
      header={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-bold text-ink-soft">
            {t('obstacle.progress', { nomor: index + 1, total: run.obstacleOrder.length })}
          </p>
          <p className="inline-flex items-center gap-1.5 rounded-full bg-butter px-3 py-1 text-sm font-bold">
            <Repeat aria-hidden className="size-4" />
            {t('practice.badge')}
          </p>
        </div>
      }
      submit={(item, choiceId) => {
        const result = submitAnswer(run, item, choiceId)
        setRun(result.state)
        return result
      }}
      leaveHalte={(exit) => setRun(leaveHalteJeda(run, exit))}
      completedActions={
        nextId ? (
          <button type="button" className={buttonClass('primary')} onClick={() => setViewId(nextId)}>
            {t('obstacle.next')}
          </button>
        ) : (
          <button type="button" className={buttonClass('primary')} onClick={() => setShowResult(true)}>
            {t('practice.toResult')}
          </button>
        )
      }
    />
  )
}
