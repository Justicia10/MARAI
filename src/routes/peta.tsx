import { Link, Navigate, createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'
import { Award, BookOpen, Lock, MapPin, Sun, Ticket, TrainFront } from 'lucide-react'
import { buttonClass } from '@/components/ui/button'
import { Illustration } from '@/components/Illustration'
import { PageHeading } from '@/components/ui/PageHeading'
import { places } from '@/content'
import { STATION_NUMBERS, type StationNumber } from '@/game/constants'
import {
  currentStoryEvent,
  enterHarapan,
  enterStation,
  getStation,
  isCekAwalDone,
  isHarapanUnlocked,
  isStationUnlocked,
  earnedTickets,
} from '@/game/journey'
import { hasTicket, obstacleProgressCount } from '@/game/progress'
import { illustrationSlot } from '@/lib/illustrations'
import { stationContent, stationPlace } from '@/lib/stations'
import { t } from '@/lib/text'
import { cn } from '@/lib/utils'
import { useJourney } from '@/state/journey'

export const Route = createFileRoute('/peta')({ component: Peta })

/**
 * Peta vertikal (Bagian 6; CLAUDE.md › Visual): START di bawah, Stasiun Harapan di puncak.
 * Urutan DOM mengikuti perjalanan (START dulu) agar pembaca layar membacanya berurutan;
 * tampilannya dibalik dengan flex-col-reverse.
 */
function Peta() {
  const { journey, save } = useJourney()
  const navigate = useNavigate()
  const hereRef = useRef<HTMLLIElement>(null)
  // Peta dimulai dari bawah: gulir ke stasiun aktif agar tidak perlu mencarinya.
  // Ditunda satu frame karena router mengatur posisi gulir setelah halaman dirender.
  useEffect(() => {
    const id = requestAnimationFrame(() => hereRef.current?.scrollIntoView?.({ block: 'center' }))
    return () => cancelAnimationFrame(id)
  }, [])
  if (!journey) return <Navigate to="/" />
  if (currentStoryEvent(journey)) return <Navigate to="/peristiwa" />

  const cekAwalDone = isCekAwalDone(journey)
  const harapanOpen = isHarapanUnlocked(journey)
  const openHarapan = () => {
    if (journey.position !== 'harapan') save(enterHarapan(journey))
    void navigate({ to: '/harapan' })
  }

  const open = (n: StationNumber) => {
    const content = stationContent(n)
    if (!content) {
      void navigate({ to: '/stasiun/$n', params: { n: String(n) } })
      return
    }
    if (!getStation(journey, n)) save(enterStation(journey, n, content.obstacles.map((o) => o.id)))
    void navigate({ to: '/stasiun/$n', params: { n: String(n) } })
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <PageHeading>{t('map.title')}</PageHeading>
        <p className="font-bold">{places.mapTitle}</p>
        <p className="flex items-center gap-1.5 font-bold">
          <Ticket aria-hidden className="size-4" />
          {t('map.tickets', { jumlah: earnedTickets(journey).length, total: STATION_NUMBERS.length })}
        </p>
        <Link to="/pustaka" className={buttonClass('quiet', 'px-0')}>
          <BookOpen aria-hidden className="size-4" />
          {t('nav.library')}
        </Link>
      </div>

      {!cekAwalDone && (
        <div className="space-y-3 rounded-2xl bg-butter p-4">
          <p>{t('map.needCekAwal')}</p>
          <Link to="/cek-awal" className={buttonClass('primary')}>
            {t('map.doCekAwal')}
          </Link>
        </div>
      )}

      <ol
        className="relative flex flex-col-reverse gap-0 rounded-3xl bg-repeat-y pl-12"
        style={{ backgroundImage: `url(${illustrationSlot('a3-peta-latar').url})`, backgroundSize: '100% auto' }}
      >
        <span aria-hidden className="rail absolute top-4 bottom-4 left-[1.1rem] w-1.5 rounded-full" />
        <li className="relative py-3">
          <span aria-hidden className="absolute top-3 -left-12 grid size-10 place-items-center rounded-full border-3 border-ink bg-butter">
            <TrainFront className="size-5" />
          </span>
          <p className="pt-2 text-lg font-extrabold">{t('map.start')}</p>
          <Illustration slot="a1-kereta" className="mt-2 w-48" />
        </li>

        {STATION_NUMBERS.map((n) => {
          const place = stationPlace(n)!
          const progress = getStation(journey, n)
          const unlocked = isStationUnlocked(journey, n)
          const ticket = progress !== undefined && hasTicket(progress)
          const here = journey.position === n && unlocked
          const available = stationContent(n) !== undefined
          const status = !unlocked ? t('map.locked') : !available ? t('map.comingSoon') : ticket ? t('map.ticket') : here ? t('map.here') : ''
          return (
            <li key={n} ref={here ? hereRef : undefined} className="relative flex flex-col-reverse gap-3 py-3">
              <aside className="flex items-start gap-3 rounded-2xl border-2 border-dashed border-sky-deep bg-sky p-3 text-sm" aria-label={t('map.routeNote', { stasiun: place.stationName })}>
                {place.images?.iconic && <Illustration slot={place.images.iconic} className="w-16 shrink-0 rounded-lg" />}
                <p className="flex items-start gap-2">
                  <MapPin aria-hidden className="mt-0.5 size-4 shrink-0" />
                  <span>
                    <span className="font-bold">{place.iconicPlace.name}.</span> {place.routeNote}
                  </span>
                </p>
              </aside>
              <div
                className={cn(
                  'relative rounded-3xl border-2 p-4',
                  here ? 'border-berry bg-blush ledge-berry' : unlocked ? 'border-ink bg-paper ledge-ink' : 'border-sky-deep bg-paper text-ink-soft',
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    'absolute top-4 -left-[3.25rem] grid size-10 place-items-center rounded-full border-3',
                    here ? 'border-berry bg-berry text-white' : unlocked ? 'border-ink bg-paper' : 'border-sky-deep bg-paper',
                  )}
                >
                  {!unlocked ? <Lock className="size-4" /> : ticket ? <Ticket className="size-5" /> : <span className="font-extrabold">{n}</span>}
                </span>
                {!unlocked ? (
                  <Illustration slot="a8-terkunci" className="float-right ml-2 w-20" />
                ) : (
                  place.images?.small && <Illustration slot={place.images.small} className="float-right ml-2 w-20" />
                )}
                <h2 className="text-xl font-extrabold">{place.stationName}</h2>
                <p>{place.theme}</p>
                {status && (
                  <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-bold">
                    {!unlocked && <Lock aria-hidden className="size-4" />}
                    {ticket && <Ticket aria-hidden className="size-4" />}
                    {status}
                  </p>
                )}
                {progress && (
                  <p className="mt-1 text-sm">
                    {t('map.obstacles', { selesai: obstacleProgressCount(progress).done, total: obstacleProgressCount(progress).total })}
                  </p>
                )}
                {unlocked && available && (
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <button type="button" className={buttonClass(ticket ? 'secondary' : 'primary')} onClick={() => open(n)}>
                      {progress && !ticket ? t('map.continue', { stasiun: place.city }) : t('map.enter', { stasiun: place.stationName })}
                    </button>
                    {ticket && (
                      <Link to="/ringkasan/$n" params={{ n: String(n) }} className={buttonClass('quiet')}>
                        {t('map.summary', { stasiun: place.city })}
                      </Link>
                    )}
                  </div>
                )}
              </div>
            </li>
          )
        })}

        <li ref={journey.position === 'harapan' ? hereRef : undefined} className="relative py-3">
          <div
            className={cn(
              'relative rounded-3xl border-2 p-4',
              journey.position === 'harapan' ? 'border-berry bg-blush ledge-berry' : harapanOpen ? 'border-ink bg-paper ledge-ink' : 'border-sky-deep bg-paper text-ink-soft',
            )}
          >
            <span
              aria-hidden
              className={cn(
                'absolute top-4 -left-[3.25rem] grid size-10 place-items-center rounded-full border-3',
                harapanOpen ? 'border-ink bg-butter' : 'border-sky-deep bg-paper',
              )}
            >
              {harapanOpen ? <Sun className="size-5" /> : <Lock className="size-4" />}
            </span>
            <h2 className="text-xl font-extrabold">{places.harapan.name}</h2>
            {!harapanOpen ? (
              <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-bold">
                <Lock aria-hidden className="size-4" />
                {t('map.harapanLocked')}
              </p>
            ) : (
              <>
                <p className="mt-1">{journey.position === 'harapan' ? t('map.here') : t('map.harapanOpen')}</p>
                {journey.badgeEarned && (
                  <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-bold">
                    <Award aria-hidden className="size-4" />
                    {t('map.badge')}
                  </p>
                )}
                <div className="mt-3">
                  <button type="button" className={buttonClass('primary')} onClick={openHarapan}>
                    {t('map.harapanEnter')}
                  </button>
                </div>
              </>
            )}
          </div>
        </li>
      </ol>

      <p className="text-sm text-ink-soft">{places.routeDisclaimer}</p>
    </div>
  )
}
