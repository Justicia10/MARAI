import { Armchair } from 'lucide-react'
import type { HalteCard } from '@/content/schema'
import { buttonClass } from '@/components/ui/button'
import { Illustration } from '@/components/Illustration'
import { PageHeading } from '@/components/ui/PageHeading'
import { t } from '@/lib/text'

/** Halte Jeda (aturan 4 dan 5): kartu materi, lalu kembali ke tahap yang sama pada rintangan aktif. */
export function HalteJeda({ card, onRetry, onSkip }: { card: HalteCard; onRetry: () => void; onSkip: () => void }) {
  return (
    <div className="space-y-5 rounded-3xl bg-sky p-5">
      <div className="flex items-center gap-3">
        <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-full border-3 border-ink bg-butter">
          <Armchair className="size-6" />
        </span>
        <PageHeading className="text-2xl font-extrabold">{t('halte.title')}</PageHeading>
      </div>
      {/* Storyboard (Bagian 8): kereta melambat dan berhenti → kartu materi. Tanpa animasi: satu panel statis. */}
      <div className="overflow-hidden rounded-2xl">
        <Illustration slot="a9-halte" className="motion-arrive w-full rounded-2xl" />
      </div>
      <p>{t('halte.message')}</p>
      <section aria-labelledby="halte-card" className="motion-appear rounded-2xl bg-paper p-4">
        <h2 id="halte-card" className="font-extrabold">
          {card.title}
        </h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {card.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        <p className="mt-3 font-bold">{card.prompt}</p>
      </section>
      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="button" className={buttonClass('primary')} onClick={onRetry}>
          {t('halte.retry')}
        </button>
        <button type="button" className={buttonClass('secondary')} onClick={onSkip}>
          {t('halte.skip')}
        </button>
      </div>
    </div>
  )
}
