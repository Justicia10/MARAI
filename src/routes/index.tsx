import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { Illustration } from '@/components/Illustration'
import { buttonClass } from '@/components/ui/button'
import { PageHeading } from '@/components/ui/PageHeading'
import { NEW_JOURNEY_CONFIRMATION } from '@/game/journey'
import { resumeTarget } from '@/lib/resume'
import { t } from '@/lib/text'
import { useJourney } from '@/state/journey'

export const Route = createFileRoute('/')({ component: Mulai })

function Mulai() {
  const { journey, begin, restart } = useJourney()
  const navigate = useNavigate()
  const [confirmOpen, setConfirmOpen] = useState(false)

  const resume = () => {
    if (!journey) return
    const target = resumeTarget(journey)
    if (target.to === '/rintangan/$id') void navigate({ to: target.to, params: { id: target.id } })
    else void navigate({ to: target.to })
  }

  return (
    <div className="space-y-6">
      <Illustration slot="a2-mulai" className="w-full max-w-sm rounded-3xl" />
      <PageHeading>Main Bareng Raisa</PageHeading>
      <p className="text-lg">{t('start.tagline')}</p>
      <div className="space-y-2 rounded-2xl border-2 border-sky-deep bg-sky p-4">
        <p>{t('start.notice')}</p>
        <p className="text-sm">{t('start.disclaimer')}</p>
      </div>

      {journey ? (
        <div className="space-y-3">
          <p className="text-ink-soft">{t('start.resumeNote')}</p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <button type="button" className={buttonClass('primary')} onClick={resume}>
              {t('start.continue')}
            </button>
            <button type="button" className={buttonClass('secondary')} onClick={() => setConfirmOpen(true)}>
              {t('start.newJourney')}
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          className={buttonClass('primary')}
          onClick={() => {
            begin()
            void navigate({ to: '/cek-awal' })
          }}
        >
          {t('start.begin')}
        </button>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title={t('newJourney.title')}
        body={t('newJourney.confirm')}
        confirmLabel={t('newJourney.yes')}
        cancelLabel={t('newJourney.cancel')}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false)
          restart(NEW_JOURNEY_CONFIRMATION)
          void navigate({ to: '/cek-awal' })
        }}
      />
    </div>
  )
}
