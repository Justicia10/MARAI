import { Link, Navigate, createFileRoute, useNavigate } from '@tanstack/react-router'
import { Sun, Ticket } from 'lucide-react'
import { useState } from 'react'
import { Illustration } from '@/components/Illustration'
import { Narrate } from '@/components/Narrate'
import { buttonClass } from '@/components/ui/button'
import { PageHeading } from '@/components/ui/PageHeading'
import { evaluationItemIds, places } from '@/content'
import { cekAkhirSet, currentStoryEvent, earnedTickets, isCekAkhirDone, isHarapanUnlocked, startCekAkhir } from '@/game/journey'
import { stationPlace } from '@/lib/stations'
import { t, type UiKey } from '@/lib/text'
import { useJourney } from '@/state/journey'

export const Route = createFileRoute('/harapan')({ component: Harapan })

const CLOSING: readonly UiKey[] = ['harapan.closing1', 'harapan.closing2', 'harapan.closing3']

/**
 * Stasiun Harapan (aturan 8; Bagian 10): pesan penutup tiga bagian yang ditampilkan bertahap,
 * lalu Cek Akhir. Terkunci sampai empat tiket didapat.
 */
function Harapan() {
  const { journey, save } = useJourney()
  const navigate = useNavigate()
  // Pemain yang sudah memulai Cek Akhir tidak perlu membaca ulang pesan penutup dari awal.
  const [part, setPart] = useState(() => (journey?.cekAkhir ? CLOSING.length - 1 : 0))

  if (!journey) return <Navigate to="/" />
  if (currentStoryEvent(journey)) return <Navigate to="/peristiwa" />
  if (!isHarapanUnlocked(journey) || journey.position !== 'harapan') return <Navigate to="/peta" />

  const isLast = part === CLOSING.length - 1
  const done = isCekAkhirDone(journey)
  const begin = () => {
    save(startCekAkhir(journey, evaluationItemIds[cekAkhirSet(journey)]))
    void navigate({ to: '/cek-akhir' })
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <PageHeading>{places.harapan.displayName}</PageHeading>
        <p className="text-ink-soft">{places.harapan.description}</p>
      </div>

      {places.harapan.image && <Illustration slot={places.harapan.image} className="w-full rounded-3xl" />}

      <section aria-labelledby="kenangan" className="space-y-2 rounded-3xl bg-sky p-4">
        <h2 id="kenangan" className="text-lg font-extrabold">
          {t('harapan.ticketsTitle')}
        </h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {earnedTickets(journey).map((n) => (
            <li key={n} className="ticket-edge flex items-center gap-2 rounded-xl bg-butter px-4 py-2 font-bold">
              <Ticket aria-hidden className="size-5 shrink-0" />
              {t('ticket.name', { tiket: stationPlace(n)?.ticketName ?? '' })}
            </li>
          ))}
        </ul>
        <p className="text-sm">{t('harapan.ticketsNote')}</p>
      </section>

      <figure className="space-y-3 rounded-3xl bg-butter p-6">
        <span aria-hidden className="grid size-14 place-items-center rounded-full border-3 border-ink bg-paper">
          <Sun className="size-8" />
        </span>
        <p className="font-bold text-ink-soft" aria-live="polite">
          {t('harapan.progress', { nomor: part + 1, total: CLOSING.length })}
        </p>
        <blockquote className="text-lg">{t(CLOSING[part]!)}</blockquote>
        <Narrate text={t(CLOSING[part]!)} />
      </figure>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        {!isLast ? (
          <button type="button" className={buttonClass('primary')} onClick={() => setPart((p) => p + 1)}>
            {t('harapan.next')}
          </button>
        ) : done ? (
          <Link to="/hasil" className={buttonClass('primary')}>
            {t('harapan.seeResults')}
          </Link>
        ) : (
          <button type="button" className={buttonClass('primary')} onClick={begin}>
            {journey.cekAkhir ? t('harapan.continueCekAkhir') : t('harapan.startCekAkhir')}
          </button>
        )}
        {part > 0 && (
          <button type="button" className={buttonClass('quiet')} onClick={() => setPart(0)}>
            {t('harapan.rereadClosing')}
          </button>
        )}
        <Link to="/peta" className={buttonClass('quiet')}>
          {t('station.toMap')}
        </Link>
      </div>
    </div>
  )
}
