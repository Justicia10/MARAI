import { Link, Outlet, createRootRoute, useRouterState } from '@tanstack/react-router'
import { LifeBuoy, Pause, Settings2 } from 'lucide-react'
import { BrandMark } from '@/components/BrandMark'
import { buttonClass } from '@/components/ui/button'
import { PageHeading } from '@/components/ui/PageHeading'
import { t } from '@/lib/text'
import { useJourney } from '@/state/journey'
import { useSettings } from '@/state/settings'

export const Route = createRootRoute({
  component: AppShell,
  notFoundComponent: NotFound,
})

/**
 * Kerangka aplikasi: tombol Jeda dan Bantuan selalu tersedia (CLAUDE.md › UI).
 * Jeda kembali ke layar Mulai; kemajuan sudah tersimpan setiap ada perubahan.
 */
function AppShell() {
  const { journey, storageOk } = useJourney()
  const { motionOn } = useSettings()
  const path = useRouterState({ select: (s) => s.location.pathname })
  return (
    <div className="min-h-dvh bg-mist font-sans text-ink" data-motion={motionOn ? 'on' : 'off'}>
      <a
        href="#isi"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
      >
        {t('nav.skip')}
      </a>
      <p className="bg-butter px-4 py-1 text-center text-sm">{t('prototype.banner')}</p>
      <header className="sticky top-0 z-30 bg-paper/95 backdrop-blur-sm">
        <nav className="mx-auto flex max-w-2xl items-center justify-between gap-2 px-4 py-1.5">
          <Link
            to="/"
            aria-label={t('nav.home')}
            className="inline-flex min-h-11 items-center gap-2 rounded-full pr-2 text-xl font-extrabold tracking-tight text-berry-dark"
          >
            <BrandMark className="size-9" />
            MARAI
          </Link>
          <div className="flex items-center gap-1">
            {journey && path !== '/' && (
              <Link to="/" className={buttonClass('quiet', 'no-underline')}>
                <Pause aria-hidden className="size-4" />
                {t('nav.pause')}
              </Link>
            )}
            <Link to="/bantuan" className={buttonClass('quiet', 'no-underline')}>
              <LifeBuoy aria-hidden className="size-4" />
              {t('help.button')}
            </Link>
          </div>
        </nav>
        <div aria-hidden className="track" />
      </header>
      {!storageOk && (
        <p role="alert" className="mx-auto mt-3 max-w-2xl rounded-2xl bg-butter px-4 py-2 text-sm">
          {t('storage.unavailable')}
        </p>
      )}
      <main id="isi" className="mx-auto max-w-2xl px-4 pt-6 pb-16">
        <Outlet />
      </main>
      <footer className="mx-auto flex max-w-2xl flex-wrap gap-x-6 border-t-2 border-dashed border-sky-deep px-4 pt-3 pb-8">
        <Link to="/pengaturan" className={buttonClass('quiet', 'px-0 text-sm')}>
          <Settings2 aria-hidden className="size-4" />
          {t('settings.link')}
        </Link>
        <Link to="/privasi" className={buttonClass('quiet', 'px-0 text-sm')}>
          {t('privacy.link')}
        </Link>
        <Link to="/fasilitator" className={buttonClass('quiet', 'px-0 text-sm')}>
          {t('facilitator.link')}
        </Link>
      </footer>
    </div>
  )
}

function NotFound() {
  return (
    <div className="space-y-4">
      <PageHeading>{t('notFound.title')}</PageHeading>
      <Link to="/" className={buttonClass('secondary')}>
        {t('notFound.back')}
      </Link>
    </div>
  )
}
