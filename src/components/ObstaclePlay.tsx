import { ShieldAlert } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import { useState, type ReactNode } from 'react'
import { ChoiceGroup } from '@/components/ChoiceGroup'
import { Discussion } from '@/components/Discussion'
import { Feedback } from '@/components/Feedback'
import { HalteJeda } from '@/components/HalteJeda'
import { buttonClass } from '@/components/ui/button'
import { PageHeading } from '@/components/ui/PageHeading'
import { getPlayableObstacle, type PlayableObstacle } from '@/content'
import type { Obstacle } from '@/content/schema'
import type { HalteJedaExit } from '@/game/halteJeda'
import { currentStage, triedChoices, type SubmitResult } from '@/game/progress'
import type { Part, StationProgress, Variant } from '@/game/types'
import { t } from '@/lib/text'

interface LastSubmission {
  part: Part
  choiceId: string
  correct: boolean
}

/**
 * Satu rintangan yang sedang dimainkan, untuk perjalanan maupun latihan ulang
 * (aturan 1–5; spesifikasi butir 2, 4, 5, 7, 12). Penilaian dilakukan pemanggil lewat src/game;
 * komponen ini hanya menampilkan state dan tidak pernah menampilkan kunci sebelum jawaban benar.
 *
 * Pemanggil memberi `key={obstacle.id}` agar state lokal direset saat pindah rintangan.
 */
export function ObstaclePlay({
  station,
  obstacle,
  header,
  submit,
  leaveHalte,
  completedActions,
}: {
  station: StationProgress
  obstacle: Obstacle
  header: ReactNode
  submit: (item: PlayableObstacle, choiceId: string) => SubmitResult
  leaveHalte: (exit: HalteJedaExit) => void
  /** Tombol setelah rintangan selesai (rintangan berikutnya, ringkasan, dst.). */
  completedActions: ReactNode
}) {
  const [chosenVariant, setChosenVariant] = useState<Variant | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [hint, setHint] = useState(false)
  const [last, setLast] = useState<LastSubmission | null>(null)

  const progress = station.obstacles[obstacle.id]
  if (!progress) return null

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
        <p className="rounded-2xl border-2 border-blush-deep bg-blush ledge-blush p-4 text-lg">{item.case}</p>
        {lastFeedback}
        <Discussion item={item} />
        <div className="flex flex-col gap-3 sm:flex-row">{completedActions}</div>
      </div>
    )
  }

  // Halte Jeda: umpan balik pilihan terakhir tetap terlihat di atas kartu materi.
  if (station.halteJeda === obstacle.id) {
    const leave = (exit: HalteJedaExit) => {
      leaveHalte(exit)
      setLast(null)
    }
    return (
      <div className="space-y-5">
        {header}
        {lastFeedback}
        <HalteJeda card={item.halteCard} onRetry={() => leave('coba-lagi')} onSkip={() => leave('lewati')} />
      </div>
    )
  }

  const stage = currentStage(progress)
  if (stage === 'done') return null

  // Tindakan baru saja benar: umpan balik kunci, lalu lanjut ke alasan.
  const showActionSolved = last?.part === 'action' && last.correct

  const onSubmit = () => {
    if (!selected) {
      setHint(true)
      return
    }
    const result = submit(item, selected)
    setLast({ part: result.part, choiceId: selected, correct: result.correct })
    setSelected(null)
    setHint(false)
  }

  const canSwitchVariant = obstacle.lightVariant !== undefined && progress.variant === null

  return (
    <div className="space-y-6">
      {header}
      <PageHeading>{item.title}</PageHeading>
      <p className="rounded-2xl border-2 border-blush-deep bg-blush ledge-blush p-4 text-lg">{item.case}</p>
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
            onSubmit()
          }}
        >
          <p className="font-bold text-berry">{stage === 'action' ? t('obstacle.stepAction') : t('obstacle.stepReason')}</p>
          <ChoiceGroup
            key={stage}
            name={`${obstacle.id}-${stage}`}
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
