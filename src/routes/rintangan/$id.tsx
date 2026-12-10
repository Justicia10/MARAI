import { Link, Navigate, createFileRoute, useNavigate } from '@tanstack/react-router'
import { ObstaclePlay } from '@/components/ObstaclePlay'
import { buttonClass } from '@/components/ui/button'
import type { StationNumber } from '@/game/constants'
import { currentStoryEvent, getStation, leaveHalteJedaInJourney, submitInJourney } from '@/game/journey'
import { findObstacle } from '@/lib/stations'
import { t } from '@/lib/text'
import { useJourney } from '@/state/journey'

export const Route = createFileRoute('/rintangan/$id')({ component: RintanganRoute })

function RintanganRoute() {
  const { id } = Route.useParams()
  return <Rintangan key={id} id={id} />
}

/** Rintangan dalam perjalanan: hasil disimpan lewat src/game (aturan 1–5). */
function Rintangan({ id }: { id: string }) {
  const { journey, save } = useJourney()
  const navigate = useNavigate()

  const found = findObstacle(id)
  if (!journey) return <Navigate to="/" />
  if (currentStoryEvent(journey)) return <Navigate to="/peristiwa" />
  if (!found) return <Navigate to="/peta" />
  const { station: content, obstacle } = found
  const n = content.station as StationNumber
  const station = getStation(journey, n)
  if (!station) return <Navigate to="/stasiun/$n" params={{ n: String(n) }} />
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
  const nextId = station.activeObstacleId

  return (
    <ObstaclePlay
      station={station}
      obstacle={obstacle}
      header={
        <p className="font-bold text-ink-soft">
          {t('obstacle.progress', { nomor: index + 1, total: station.obstacleOrder.length })}
        </p>
      }
      submit={(item, choiceId) => {
        const { journey: next, result } = submitInJourney(journey, item, choiceId)
        save(next)
        return result
      }}
      leaveHalte={(exit) => save(leaveHalteJedaInJourney(journey, exit))}
      completedActions={
        nextId ? (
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
        )
      }
    />
  )
}
