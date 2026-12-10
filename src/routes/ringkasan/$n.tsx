import { Link, Navigate, createFileRoute, useNavigate } from '@tanstack/react-router'
import { BookOpen, Repeat, Star, Ticket, TrainFront } from 'lucide-react'
import { buttonClass } from '@/components/ui/button'
import { PageHeading } from '@/components/ui/PageHeading'
import { places } from '@/content'
import { currentStoryEvent, departToNext, getStation, isHarapanUnlocked } from '@/game/journey'
import { stationSummary } from '@/game/summary'
import { findObstacle, parseStationNumber, stationPlace } from '@/lib/stations'
import { t } from '@/lib/text'
import { useJourney } from '@/state/journey'

export const Route = createFileRoute('/ringkasan/$n')({ component: Ringkasan })

/** Ringkasan stasiun dan tiket (aturan 3 dan 10; Bagian 8). */
function Ringkasan() {
  const { n: raw } = Route.useParams()
  const { journey, save } = useJourney()
  const navigate = useNavigate()
  const n = parseStationNumber(raw)
  if (!journey) return <Navigate to="/" />
  if (n === null) return <Navigate to="/peta" />
  if (currentStoryEvent(journey)) return <Navigate to="/peristiwa" />
  const station = getStation(journey, n)
  if (!station) return <Navigate to="/peta" />
  const summary = stationSummary(station)
  if (!summary.ticket) {
    return station.activeObstacleId ? (
      <Navigate to="/rintangan/$id" params={{ id: station.activeObstacleId }} />
    ) : (
      <Navigate to="/peta" />
    )
  }
  const place = stationPlace(n)
  // Berangkat hanya dari stasiun tempat pemain berada (Bagian 9 butir 3); kembali ke stasiun lama tidak memicu keberangkatan.
  const nextName =
    journey.position !== n ? undefined : n < 4 ? stationPlace(n + 1)?.city : isHarapanUnlocked(journey) ? places.harapan.name : undefined
  const depart = () => {
    const next = departToNext(journey)
    save(next)
    void navigate({ to: currentStoryEvent(next) ? '/peristiwa' : next.position === 'harapan' ? '/harapan' : '/peta' })
  }

  return (
    <div className="space-y-6">
      <PageHeading>{t('summary.title', { stasiun: place?.stationName ?? '' })}</PageHeading>

      <div className="ticket-edge rounded-2xl bg-butter px-8 py-5 ledge-butter">
        <p className="flex items-center gap-2 text-sm font-bold">
          <Ticket aria-hidden className="size-5" />
          {place?.stationName}
        </p>
        <p className="mt-1 text-2xl font-extrabold">{t('ticket.name', { tiket: place?.ticketName ?? '' })}</p>
        <p className="mt-2">
          {n < 4
            ? t('ticket.earned', { tiket: place?.ticketName ?? '', stasiun: stationPlace(n + 1)?.city ?? '' })
            : t('ticket.earnedLast', { tiket: place?.ticketName ?? '' })}
        </p>
      </div>

      <div className="space-y-1">
        <p className="flex items-center gap-1" aria-hidden>
          {Array.from({ length: summary.totalObstacles }, (_, i) => (
            <Star
              key={i}
              aria-hidden
              className={i < summary.stars ? 'size-7 fill-coral stroke-ink' : 'size-7 stroke-ink-soft'}
            />
          ))}
        </p>
        <p className="font-bold">{t('summary.stars', { bintang: summary.stars, total: summary.totalObstacles })}</p>
      </div>

      <section className="space-y-2 rounded-2xl border-2 border-sky-deep bg-paper ledge-sky p-4">
        <p className="text-lg font-extrabold">{t('summary.points', { poin: summary.points, maks: summary.maxPoints })}</p>
        <p className="text-sm text-ink-soft">{t('summary.note')}</p>
      </section>

      {summary.allClear ? (
        <p className="rounded-2xl bg-sky p-4">{t('summary.allClear')}</p>
      ) : (
        <section className="space-y-3 rounded-2xl bg-blush p-4">
          <p className="font-bold">{t('summary.reread', { daftarRintangan: summary.reread.join(', ') })}</p>
          <ul className="space-y-2">
            {summary.reread.map((id) => (
              <li key={id}>
                <Link to="/rintangan/$id" params={{ id }} className={buttonClass('quiet', 'justify-start px-0')}>
                  <BookOpen aria-hidden className="size-4" />
                  {t('summary.rereadLink', { rintangan: `${id}, ${findObstacle(id)?.obstacle.title ?? ''}` })}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        {nextName ? (
          <button type="button" className={buttonClass('primary')} onClick={depart}>
            <TrainFront aria-hidden className="size-5" />
            {t('summary.depart', { stasiun: nextName })}
          </button>
        ) : (
          <Link to="/peta" className={buttonClass('primary')}>
            {t('summary.toMap')}
          </Link>
        )}
        <Link to="/latihan/$n" params={{ n: String(n) }} className={buttonClass('secondary')}>
          <Repeat aria-hidden className="size-4" />
          {t('summary.practice')}
        </Link>
        {nextName && (
          <Link to="/peta" className={buttonClass('quiet')}>
            {t('summary.toMap')}
          </Link>
        )}
      </div>
    </div>
  )
}
