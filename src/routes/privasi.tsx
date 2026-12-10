import { createFileRoute } from '@tanstack/react-router'
import { PageHeading } from '@/components/ui/PageHeading'
import { t, type UiKey } from '@/lib/text'

export const Route = createFileRoute('/privasi')({ component: Privasi })

const SECTIONS: readonly [UiKey, UiKey][] = [
  ['privacy.stored.title', 'privacy.stored.body'],
  ['privacy.notStored.title', 'privacy.notStored.body'],
  ['privacy.noServer.title', 'privacy.noServer.body'],
  ['privacy.delete.title', 'privacy.delete.body'],
  ['privacy.facilitator.title', 'privacy.facilitator.body'],
  ['privacy.links.title', 'privacy.links.body'],
]

/**
 * Pemberitahuan privasi (CLAUDE.md › Privasi dan keamanan). Isinya menjelaskan perilaku aplikasi
 * yang sebenarnya; dapat dibuka dari mana saja tanpa syarat.
 */
function Privasi() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <PageHeading>{t('privacy.title')}</PageHeading>
        <p className="rounded-2xl bg-butter p-3 text-sm">{t('privacy.draft')}</p>
      </div>
      {SECTIONS.map(([title, body]) => (
        <section key={title} className="space-y-1">
          <h2 className="text-lg font-extrabold">{t(title)}</h2>
          <p>{t(body)}</p>
        </section>
      ))}
    </div>
  )
}
