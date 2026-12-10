import { createFileRoute, useRouter } from '@tanstack/react-router'
import { buttonClass } from '@/components/ui/button'
import { PageHeading } from '@/components/ui/PageHeading'
import { library, references, stations } from '@/content'
import { stationPlace } from '@/lib/stations'
import { t } from '@/lib/text'

export const Route = createFileRoute('/pustaka')({ component: Pustaka })

/**
 * Pustaka (spesifikasi butir 15): materi pembuka dan kartu Halte Jeda per stasiun,
 * rujukan ayat tanpa terjemahan, dan daftar rujukan. Dapat dibuka kapan saja tanpa syarat poin.
 */
function Pustaka() {
  const router = useRouter()
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <PageHeading>{t('library.title')}</PageHeading>
        <p>{t('library.intro')}</p>
      </div>

      {stations.map((s) => (
        <section key={s.station} aria-labelledby={`materi-${s.station}`} className="space-y-4">
          <h2 id={`materi-${s.station}`} className="text-xl font-extrabold">
            {t('library.station', { stasiun: stationPlace(s.station)?.stationName ?? s.city })}
          </h2>
          <div className="rounded-2xl bg-butter p-4">
            <h3 className="font-extrabold">{t('library.opening')}</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {s.openingMaterial.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
          <h3 className="font-extrabold">{t('library.halte')}</h3>
          <ul className="space-y-3">
            {s.obstacles.map((o) => (
              <li key={o.id} className="rounded-2xl bg-sky p-4">
                <h4 className="font-extrabold">{o.halteCard.title}</h4>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {o.halteCard.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          {s.obstacles.some((o) => o.materialCards?.some((c) => c.placement === 'pustaka')) && (
            <>
              <h3 className="font-extrabold">{t('library.materialCards')}</h3>
              {s.obstacles
                .filter((o) => o.materialCards?.some((c) => c.placement === 'pustaka'))
                .map((o) => (
                  <ul key={o.id} id={`kartu-${o.id}`} className="grid scroll-mt-20 gap-3 sm:grid-cols-2">
                    {o.materialCards!
                      .filter((c) => c.placement === 'pustaka')
                      .map((c) => (
                        <li key={c.title} className="rounded-2xl bg-butter p-4">
                          <h4 className="font-extrabold">{c.title}</h4>
                          <p className="mt-1">{c.text}</p>
                        </li>
                      ))}
                  </ul>
                ))}
            </>
          )}
        </section>
      ))}

      <section aria-labelledby="ayat" className="space-y-3">
        <h2 id="ayat" className="text-xl font-extrabold">
          {t('library.verses')}
        </h2>
        <ul className="space-y-2">
          {library.verses.map((v) => (
            <li key={v.ref} className="rounded-2xl border-2 border-sky-deep bg-paper ledge-sky p-3">
              <span className="font-bold">
                {v.surah} {v.ref}
              </span>
              : {v.theme}
              {v.translation && <blockquote className="mt-2 border-l-4 border-blush pl-3">{v.translation}</blockquote>}
            </li>
          ))}
        </ul>
        <p className="text-sm text-ink-soft">{t('library.versesNote')}</p>
      </section>

      <section aria-labelledby="rujukan" className="space-y-3">
        <h2 id="rujukan" className="text-xl font-extrabold">
          {t('library.references')}
        </h2>
        <ol className="list-decimal space-y-2 pl-6 text-sm">
          {references.map((r) => (
            <li key={r.ref} value={r.ref}>
              {r.url ? (
                <a href={r.url} target="_blank" rel="noreferrer" className="underline decoration-2 underline-offset-2">
                  {r.title}
                </a>
              ) : (
                r.title
              )}
              {r.note && <span className="text-ink-soft"> {r.note}</span>}
            </li>
          ))}
        </ol>
      </section>

      <button type="button" className={buttonClass('secondary')} onClick={() => router.history.back()}>
        {t('help.back')}
      </button>
    </div>
  )
}
