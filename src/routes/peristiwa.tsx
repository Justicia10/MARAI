import { Navigate, createFileRoute } from '@tanstack/react-router'
import { House, Lightbulb, NotebookPen, TrainFront, UserRound, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { buttonClass } from '@/components/ui/button'
import { Illustration } from '@/components/Illustration'
import { Narrate } from '@/components/Narrate'
import { PageHeading } from '@/components/ui/PageHeading'
import { fillCharacterNames, storyEvents } from '@/content'
import { currentStoryEvent, resolveStoryEvent } from '@/game/journey'
import type { StationNumber } from '@/game/constants'
import { afterStoryEvent, type StoryEventExit } from '@/game/storyEvents'
import { t } from '@/lib/text'
import { cn } from '@/lib/utils'
import { useJourney } from '@/state/journey'

export const Route = createFileRoute('/peristiwa')({ component: Peristiwa })

/** Ikon dekoratif per panel; teks panel sudah memuat seluruh isi adegan. */
const PANEL_ICONS: Record<string, readonly LucideIcon[]> = {
  'gangguan-kereta': [TrainFront, NotebookPen, House],
  'gempa-ringan': [TrainFront, Lightbulb, UserRound],
}

/** Panel yang diberi guncangan ringan bila animasi menyala (Bagian 8: dapat dimatikan di Pengaturan). */
const SHAKE_PANELS: Record<string, number> = { 'gempa-ringan': 0 }

/**
 * Peristiwa cerita sebagai tiga panel (Bagian 8): dapat dilewati tanpa konsekuensi (aturan 5),
 * tidak dipicu jawaban (aturan 6), tanpa kilatan atau suara. Guncangan hanya bila animasi menyala;
 * tanpa animasi, panelnya menjadi alternatif statis dengan isi yang sama.
 */
function Peristiwa() {
  const { journey, save } = useJourney()
  const [panel, setPanel] = useState(0)
  // Tujuan setelah adegan terakhir ditutup; dipakai juga saat layar ini dirender ulang tanpa adegan.
  const [after, setAfter] = useState<StationNumber | null>(null)

  if (!journey) return <Navigate to="/" />
  const eventId = currentStoryEvent(journey)
  if (!eventId) {
    return after === null ? <Navigate to="/peta" /> : <Navigate to="/stasiun/$n" params={{ n: String(after) }} />
  }
  const event = storyEvents.find((e) => e.id === eventId)

  const close = (exit: StoryEventExit) => {
    const next = resolveStoryEvent(journey, exit)
    save(next)
    setPanel(0)
    if (currentStoryEvent(next)) return
    const target = afterStoryEvent(eventId)
    if (target.to === 'station') setAfter(target.station)
  }

  if (!event) {
    // Adegan belum punya isi di prototipe: tetap dapat dilewati.
    return (
      <div className="space-y-4">
        <PageHeading>{t('station.comingSoon')}</PageHeading>
        <button type="button" className={buttonClass('primary')} onClick={() => close('lewati')}>
          {t('story.skip')}
        </button>
      </div>
    )
  }

  const isLast = panel === event.panels.length - 1
  const Icon = PANEL_ICONS[event.id]?.[panel] ?? TrainFront

  return (
    <div className="space-y-6">
      <PageHeading>{event.title}</PageHeading>
      <p className="font-bold text-ink-soft" aria-live="polite">
        {t('story.progress', { nomor: panel + 1, total: event.panels.length })}
      </p>
      <figure className="space-y-4 rounded-3xl bg-sky p-6">
        {event.images?.[panel] ? (
          <Illustration
            key={panel}
            slot={event.images[panel]}
            className={cn('w-full rounded-2xl border-2 border-ink', SHAKE_PANELS[event.id] === panel && 'motion-shake')}
          />
        ) : (
          <span aria-hidden className="grid size-20 place-items-center rounded-full border-3 border-ink bg-paper">
            <Icon className="size-10" />
          </span>
        )}
        <figcaption className="text-lg">{fillCharacterNames(event.panels[panel]!)}</figcaption>
      </figure>
      {isLast && <p className="rounded-2xl bg-butter p-4 text-lg font-extrabold">{event.message}</p>}
      <Narrate text={[fillCharacterNames(event.panels[panel]!), ...(isLast ? [event.message] : [])].join(' ')} />
      <div className="flex flex-col gap-3 sm:flex-row">
        {isLast ? (
          <button type="button" className={buttonClass('primary')} onClick={() => close('selesai')}>
            {t('story.done')}
          </button>
        ) : (
          <button type="button" className={buttonClass('primary')} onClick={() => setPanel((p) => p + 1)}>
            {t('story.next')}
          </button>
        )}
        {!isLast && (
          <button type="button" className={buttonClass('secondary')} onClick={() => close('lewati')}>
            {t('story.skip')}
          </button>
        )}
      </div>
    </div>
  )
}
