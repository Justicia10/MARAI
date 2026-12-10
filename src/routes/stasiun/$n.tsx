import { Link, Navigate, createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { buttonClass } from '@/components/ui/button'
import { Illustration } from '@/components/Illustration'
import { Narrate } from '@/components/Narrate'
import { PageHeading } from '@/components/ui/PageHeading'
import { fillCharacterNames } from '@/content'
import { currentStoryEvent, enterStation, getStation, isStationUnlocked } from '@/game/journey'
import { hasTicket } from '@/game/progress'
import { parseStationNumber, stationContent, stationPlace } from '@/lib/stations'
import { t } from '@/lib/text'
import { useJourney } from '@/state/journey'

export const Route = createFileRoute('/stasiun/$n')({ component: Pembuka })

/** Pembuka stasiun: dialog, tujuan belajar, dan materi pembuka yang tampil bertahap (Bagian 9 butir 2). */
function Pembuka() {
  const { n: raw } = Route.useParams()
  const { journey, save } = useJourney()
  const navigate = useNavigate()
  const [shown, setShown] = useState(1)

  const n = parseStationNumber(raw)
  if (!journey) return <Navigate to="/" />
  if (n === null) return <Navigate to="/peta" />
  if (currentStoryEvent(journey)) return <Navigate to="/peristiwa" />

  const place = stationPlace(n)
  const content = stationContent(n)
  if (!content || !isStationUnlocked(journey, n)) {
    return (
      <div className="space-y-4">
        <PageHeading>{place?.stationName ?? t('map.title')}</PageHeading>
        <p>{isStationUnlocked(journey, n) ? t('station.comingSoon') : t('map.locked')}</p>
        <Link to="/peta" className={buttonClass('secondary')}>
          {t('station.toMap')}
        </Link>
      </div>
    )
  }

  const progress = getStation(journey, n)
  const material = content.openingMaterial
  const allShown = shown >= material.length

  const begin = () => {
    let next = journey
    if (!progress) next = enterStation(journey, n, content.obstacles.map((o) => o.id))
    else if (journey.position !== n) next = { ...journey, position: n }
    if (next !== journey) save(next)
    const station = getStation(next, n)!
    if (station.activeObstacleId) void navigate({ to: '/rintangan/$id', params: { id: station.activeObstacleId } })
    else void navigate({ to: '/ringkasan/$n', params: { n: String(n) } })
  }

  const started = progress !== undefined && Object.values(progress.obstacles).some((o) => o.variant !== null)
  const finished = progress !== undefined && hasTicket(progress)

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        {place?.images?.large && <Illustration slot={place.images.large} className="mb-4 w-full rounded-3xl" />}
        <p className="font-bold text-berry">{place?.stationName}</p>
        <PageHeading>{content.title}</PageHeading>
        <p className="text-ink-soft">{content.setting}</p>
      </div>

      <ul className="space-y-3">
        {content.dialogue.map((line, i) => {
          const isP = line.speaker === 'namaP'
          return (
            <li key={i} className={isP ? 'mr-8' : 'ml-8'}>
              <p className={isP ? 'rounded-2xl rounded-tl-sm bg-blush p-3' : 'rounded-2xl rounded-tr-sm bg-sky p-3'}>
                <span className="block text-sm font-extrabold">{fillCharacterNames(`{${line.speaker}}`)}</span>
                {fillCharacterNames(line.text)}
              </p>
            </li>
          )
        })}
      </ul>
      <Narrate
        text={content.dialogue
          .map((line) => `${fillCharacterNames(`{${line.speaker}}`)}: ${fillCharacterNames(line.text)}`)
          .join(' ')}
      />

      <section aria-labelledby="goal" className="rounded-2xl border-2 border-ink bg-paper p-4 ledge-ink">
        <h2 id="goal" className="font-extrabold">
          {t('station.goal')}
        </h2>
        <p className="mt-1">{content.learningGoal}</p>
      </section>

      <section aria-labelledby="material" className="space-y-3">
        <h2 id="material" className="text-lg font-extrabold">
          {t('station.material')}
        </h2>
        <ol className="space-y-2" aria-live="polite">
          {material.slice(0, shown).map((m, i) => (
            <li key={i} className="flex gap-3 rounded-2xl bg-butter p-3">
              <span aria-hidden className="font-extrabold">
                {i + 1}.
              </span>
              <span>{m}</span>
            </li>
          ))}
        </ol>
        {!allShown && (
          <div className="flex flex-wrap gap-2">
            <button type="button" className={buttonClass('secondary')} onClick={() => setShown((s) => s + 1)}>
              {t('station.next')}
            </button>
            <button type="button" className={buttonClass('quiet')} onClick={() => setShown(material.length)}>
              {t('station.showAll')}
            </button>
          </div>
        )}
      </section>

      {allShown && (
        <div className="flex flex-col gap-3 sm:flex-row">
          {finished ? (
            <Link to="/ringkasan/$n" params={{ n: String(n) }} className={buttonClass('primary')}>
              {t('map.summary', { stasiun: content.city })}
            </Link>
          ) : (
            <button type="button" className={buttonClass('primary')} onClick={begin}>
              {started ? t('station.continue') : t('station.begin')}
            </button>
          )}
          <Link to="/peta" className={buttonClass('secondary')}>
            {t('station.toMap')}
          </Link>
        </div>
      )}
    </div>
  )
}
