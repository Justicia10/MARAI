import { Link } from '@tanstack/react-router'
import { BookOpen, CheckCircle2 } from 'lucide-react'
import { SupportActivity } from '@/components/SupportActivity'
import { TurnTaking } from '@/components/TurnTaking'
import { buttonClass } from '@/components/ui/button'
import { references, type PlayableObstacle } from '@/content'
import { t } from '@/lib/text'

/**
 * Pembahasan lengkap, hanya setelah tindakan dan alasan benar (spesifikasi butir 4.3):
 * kunci, pembahasan, umpan balik semua pilihan, langkah praktis, nilai, dan sumber.
 */
export function Discussion({ item }: { item: PlayableObstacle }) {
  const keyOption = item.options.find((o) => o.id === item.answerKey)!
  const keyReason = item.reasons.find((r) => r.id === item.reasonKey)!
  const sources = item.sources.map((n) => references.find((r) => r.ref === n)).filter((r) => r !== undefined)
  return (
    <section aria-labelledby="pembahasan" className="space-y-5 rounded-3xl border-2 border-ink bg-paper p-5 ledge-ink">
      <h2 id="pembahasan" className="text-xl font-extrabold">
        {t('obstacle.discussion')}
      </h2>
      <dl className="space-y-3">
        <div>
          <dt className="flex items-center gap-1.5 font-extrabold">
            <CheckCircle2 aria-hidden className="size-4 text-ok" />
            {t('obstacle.keyAction')}
          </dt>
          <dd>
            {keyOption.id}. {keyOption.text}
          </dd>
        </div>
        <div>
          <dt className="flex items-center gap-1.5 font-extrabold">
            <CheckCircle2 aria-hidden className="size-4 text-ok" />
            {t('obstacle.keyReason')}
          </dt>
          <dd>
            {keyReason.id}. {keyReason.text}
          </dd>
        </div>
      </dl>
      <p>{item.explanation}</p>

      {item.materialCards.some((c) => c.placement === 'wajib') && (
        <div className="space-y-2">
          <h3 className="font-extrabold">{t('obstacle.materialCards')}</h3>
          <ul className="grid gap-2 sm:grid-cols-2">
            {item.materialCards
              .filter((c) => c.placement === 'wajib')
              .map((c) => (
                <li key={c.title} className="rounded-2xl bg-butter p-3">
                  <p className="font-extrabold">{c.title}</p>
                  <p className="text-sm">{c.text}</p>
                </li>
              ))}
          </ul>
        </div>
      )}
      {item.materialCards.some((c) => c.placement === 'pustaka') && (
        <Link to="/pustaka" hash={`kartu-${item.id}`} className={buttonClass('quiet', 'justify-start px-0')}>
          <BookOpen aria-hidden className="size-4" />
          {t('obstacle.moreInLibrary')}
        </Link>
      )}

      <SupportActivity activities={item.activities} description={item.supportActivity} />

      <TurnTaking />

      <details className="rounded-2xl bg-sky p-4">
        <summary className="min-h-11 cursor-pointer content-center font-extrabold">{t('obstacle.otherOptions')}</summary>
        <ul className="mt-2 space-y-2">
          {item.options.map((o) => (
            <li key={o.id}>
              <span className="font-bold">
                {o.id}. {o.text}
              </span>
              <br />
              {o.feedback}
            </li>
          ))}
          {item.reasons.map((r) => (
            <li key={`r${r.id}`}>
              <span className="font-bold">
                {r.id}. {r.text}
              </span>
              <br />
              {r.feedback}
            </li>
          ))}
        </ul>
      </details>

      <div>
        <h3 className="font-extrabold">{t('obstacle.solution')}</h3>
        <p>{item.solution}</p>
      </div>
      <div>
        <h3 className="font-extrabold">{t('obstacle.values')}</h3>
        <ul className="mt-1 flex flex-wrap gap-2">
          {item.values.map((v) => (
            <li key={v} className="rounded-full bg-butter px-3 py-1 text-sm font-bold">
              {v}
            </li>
          ))}
        </ul>
      </div>
      {sources.length > 0 && (
        <div>
          <h3 className="font-extrabold">{t('obstacle.sources')}</h3>
          <ol className="mt-1 list-decimal space-y-1 pl-5 text-sm">
            {sources.map((s) => (
              <li key={s.ref}>
                {s.url ? (
                  <a href={s.url} target="_blank" rel="noreferrer" className="underline decoration-2 underline-offset-2">
                    {s.title}
                  </a>
                ) : (
                  s.title
                )}
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  )
}
