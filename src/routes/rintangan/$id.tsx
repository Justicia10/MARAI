import { Link, Navigate, createFileRoute, useNavigate } from '@tanstack/react-router'
import { ShieldAlert } from 'lucide-react'
import { useState } from 'react'
import { ChoiceGroup } from '@/components/ChoiceGroup'
import { Discussion } from '@/components/Discussion'
import { Feedback } from '@/components/Feedback'
import { HalteJeda } from '@/components/HalteJeda'
import { buttonClass } from '@/components/ui/button'
import { PageHeading } from '@/components/ui/PageHeading'
import { getPlayableObstacle } from '@/content'
import type { StationNumber } from '@/game/constants'
import { getStation, leaveHalteJedaInJourney, submitInJourney } from '@/game/journey'
import { currentStage, triedChoices } from '@/game/progress'
import type { Part, Variant } from '@/game/types'
import { findObstacle } from '@/lib/stations'
import { t } from '@/lib/text'
import { useJourney } from '@/state/journey'

export const Route = createFileRoute('/rintangan/$id')({ component: RintanganRoute })

function RintanganRoute() {
  const { id } = Route.useParams()
  // key: state lokal (pilihan, umpan balik terakhir) direset saat pindah rintangan.
  return <Rintangan key={id} id={id} />
}

interface LastSubmission {
  part: Part
  choiceId: string
  correct: boolean
}

/**
 * Rintangan (aturan 1–5; spesifikasi butir 2, 4, 5, 7).
 * Semua penilaian dilakukan oleh src/game; layar ini hanya menampilkan state dan
 * tidak pernah menampilkan kunci sebelum jawaban benar dikirim.
 */
function Rintangan({ id }: { id: string }) {
  const { journey, save } = useJourney()
  const navigate = useNavigate()
  const [chosenVariant, setChosenVariant] = useState<Variant | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [hint, setHint] = useState(false)
  const [last, setLast] = useState<LastSubmission | null>(null)

  const found = findObstacle(id)
  if (!journey) return <Navigate to="/" />
  if (!found) return <Navigate to="/peta" />
  const { station: content, obstacle } = found
  const n = content.station as StationNumber
  const station = getStation(journey, n)
  if (!station || station.mode !== 'journey') return <Navigate to="/stasiun/$n" params={{ n: String(n) }} />
  const progress = station.obstacles[id]
  if (!progress) return <Navigate to="/peta" />
  if (!progress.completed && station.activeObstacleId !== id) {
    return station.activeObstacleId ? (
      <Navigate to="/rintangan/$id" params={{ id: station.activeObstacleId }} />
    ) : (
      <Navigate to="/ringkasan/$n" params={{ n: String(n) }} />
    )
  }

  const index = station.obstacleOrder.indexOf(id)
  const header = (
    <div className="space-y-1">
      <p className="font-bold text-ink-soft">
        {t('obstacle.progress', { nomor: index + 1, total: station.obstacleOrder.length })}
      </p>
    </div>
  )

  // Pemberitahuan topik sebelum kasus sensitif; varian dipilih di sini (spesifikasi butir 2).
  if (!progress.completed && obstacle.topicWarning && progress.variant === null && chosenVariant === null) {
    return (
      <div className="space-y-5">
        {header}
        <div className="space-y-4 rounded-3xl border-2 border-coral bg-blush p-5">
          <div className="flex items-center gap-3">
            <ShieldAlert aria-hidden className="size-7 shrink-0" />
            <PageHeading className="text-2xl font-extrabold">{t('topic.warning.title')}</PageHeading>
          </div>
          <p>{obstacle.topicWarning}</p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <button type="button" className={buttonClass('primary')} onClick={() => setChosenVariant('utama')}>
              {t('topic.warning.continue')}
            </button>
            <button type="button" className={buttonClass('secondary')} onClick={() => setChosenVariant('ringan')}>
              {t('topic.warning.light')}
            </button>
          </div>
          <p className="text-sm">
            <Link to="/bantuan" className="font-bold underline decoration-2 underline-offset-2">
              {t('help.button')}
            </Link>
          </p>
        </div>
      </div>
    )
  }

  const variant: Variant = progress.variant ?? chosenVariant ?? 'utama'
  const item = getPlayableObstacle(obstacle, variant)
  const nextId = station.activeObstacleId

  const lastFeedback = (() => {
    if (!last) return null
    const list = last.part === 'action' ? item.options : item.reasons
    const choice = list.find((c) => c.id === last.choiceId)
    return choice ? <Feedback correct={last.correct} text={choice.feedback} /> : null
  })()

  // Rintangan selesai: pembahasan lengkap.
  if (progress.completed) {
    return (
      <div className="space-y-6">
        {header}
        <PageHeading>{item.title}</PageHeading>
        <p className="rounded-2xl border-2 border-blush-deep bg-blush p-4 text-lg">{item.case}</p>
        {lastFeedback}
        <Discussion item={item} />
        <div className="flex flex-col gap-3 sm:flex-row">
          {nextId ? (
            <button
              type="button"
              className={buttonClass('primary')}
              onClick={() => void navigate({ to: '/rintangan/$id', params: { id: nextId } })}
            >
              {t('obstacle.next')}
            </button>
          ) : (
            <Link to="/ringkasan/$n" params={{ n: String(n) }} className={buttonClass('primary')}>
              {t('obstacle.toSummary')}
            </Link>
          )}
        </div>
      </div>
    )
  }

  // Halte Jeda: umpan balik pilihan terakhir tetap terlihat di atas kartu materi.
  if (station.halteJeda === id) {
    return (
      <div className="space-y-5">
        {header}
        {lastFeedback}
        <HalteJeda
          card={item.halteCard}
          onRetry={() => {
            save(leaveHalteJedaInJourney(journey, 'coba-lagi'))
            setLast(null)
          }}
          onSkip={() => {
            save(leaveHalteJedaInJourney(journey, 'lewati'))
            setLast(null)
          }}
        />
      </div>
    )
  }

  const stage = currentStage(progress)
  if (stage === 'done') return null

  // Tindakan baru saja benar: tampilkan umpan balik kunci, lalu lanjut ke alasan.
  const showActionSolved = last?.part === 'action' && last.correct

  const submit = () => {
    if (!selected) {
      setHint(true)
      return
    }
    const { journey: next, result } = submitInJourney(journey, item, selected)
    save(next)
    setLast({ part: result.part, choiceId: selected, correct: result.correct })
    setSelected(null)
    setHint(false)
  }

  const canSwitchVariant = obstacle.lightVariant !== undefined && progress.variant === null

  return (
    <div className="space-y-6">
      {header}
      <PageHeading>{item.title}</PageHeading>
      <p className="rounded-2xl border-2 border-blush-deep bg-blush p-4 text-lg">{item.case}</p>
      {canSwitchVariant && (
        <button
          type="button"
          className={buttonClass('quiet', 'text-sm')}
          onClick={() => setChosenVariant(variant === 'ringan' ? 'utama' : 'ringan')}
        >
          {variant === 'ringan' ? t('topic.warning.continue') : t('topic.warning.light')}
        </button>
      )}

      {showActionSolved ? (
        <div className="space-y-4">
          {lastFeedback}
          <button type="button" className={buttonClass('primary')} onClick={() => setLast(null)}>
            {t('obstacle.toReason')}
          </button>
        </div>
      ) : (
        <form
          className="space-y-5"
          onSubmit={(e) => {
            e.preventDefault()
            submit()
          }}
        >
          <p className="font-bold text-berry">{stage === 'action' ? t('obstacle.stepAction') : t('obstacle.stepReason')}</p>
          <ChoiceGroup
            key={stage}
            name={`${id}-${stage}`}
            legend={stage === 'action' ? item.question : t('obstacle.reasonPrompt')}
            choices={stage === 'action' ? item.options : item.reasons}
            value={selected}
            onChange={(v) => {
              setSelected(v)
              setHint(false)
            }}
            tried={triedChoices(progress, stage)}
          />
          {last && !last.correct && (
            <div className="space-y-2">
              {lastFeedback}
              <p className="text-sm">{t('obstacle.tryAnother')}</p>
            </div>
          )}
          {hint && (
            <p role="alert" className="font-bold text-notyet">
              {t('obstacle.choose')}
            </p>
          )}
          <button type="submit" className={buttonClass('primary')}>
            {t('obstacle.submit')}
          </button>
        </form>
      )}
    </div>
  )
}
