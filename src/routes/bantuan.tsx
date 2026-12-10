import { createFileRoute, useRouter } from '@tanstack/react-router'
import { Globe, MapPin, MessageCircle, Phone } from 'lucide-react'
import { buttonClass } from '@/components/ui/button'
import { PageHeading } from '@/components/ui/PageHeading'
import { helpContacts } from '@/content'
import { t } from '@/lib/text'

export const Route = createFileRoute('/bantuan')({ component: Bantuan })

/** Halaman bantuan: dapat dibuka dari mana saja tanpa syarat poin (CLAUDE.md › UI). */
/** “A, B, dan C” */
function listNames(names: readonly string[]): string {
  if (names.length <= 1) return names.join('')
  return `${names.slice(0, -1).join(', ')}, dan ${names.at(-1)}`
}

function Bantuan() {
  const router = useRouter()
  // Spesifikasi butir 13: korban laki-laki dewasa diarahkan ke layanan untuk semua orang.
  const forEveryone = listNames(helpContacts.filter((c) => c.audience === 'semua').map((c) => c.name))
  return (
    <div className="space-y-6">
      <PageHeading>{t('help.title')}</PageHeading>
      <p>{t('help.intro')}</p>
      <ul className="space-y-4">
        {helpContacts.map((c) => (
          <li key={c.name} className="space-y-2 rounded-2xl border-2 border-sky-deep bg-paper ledge-sky p-4">
            <h2 className="text-lg font-extrabold">{c.name}</h2>
            <p>{c.scope}</p>
            {c.audience === 'perempuan-dan-anak' && <p className="text-sm">{t('help.womenChildren', { layanan: forEveryone })}</p>}
            <div className="flex flex-wrap gap-2">
              {c.channels.map((ch) => {
                if (ch.type === 'telepon')
                  return (
                    <a key={ch.value} href={`tel:${ch.value}`} className={buttonClass('secondary')}>
                      <Phone aria-hidden className="size-4" />
                      {t('help.call', { nomor: ch.label ?? ch.value })}
                    </a>
                  )
                if (ch.type === 'whatsapp')
                  return (
                    <a
                      key={ch.value}
                      href={`https://wa.me/62${ch.value.replace(/^0/, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className={buttonClass('secondary')}
                    >
                      <MessageCircle aria-hidden className="size-4" />
                      {t('help.whatsapp', { nomor: ch.value })}
                    </a>
                  )
                if (ch.type === 'web')
                  return (
                    <a key={ch.value} href={`https://${ch.value}`} target="_blank" rel="noreferrer" className={buttonClass('secondary')}>
                      <Globe aria-hidden className="size-4" />
                      {t('help.web', { alamat: ch.value })}
                    </a>
                  )
                return (
                  <p key={ch.value} className="inline-flex min-h-11 items-center gap-2 font-bold">
                    <MapPin aria-hidden className="size-4" />
                    {t('help.visit')}
                  </p>
                )
              })}
            </div>
            <p className="text-sm text-ink-soft">{t('help.hours', { jam: c.hours })}</p>
            {c.needsVerification && <p className="text-sm text-ink-soft">{t('help.unverified')}</p>}
          </li>
        ))}
      </ul>
      <button type="button" className={buttonClass('secondary')} onClick={() => router.history.back()}>
        {t('help.back')}
      </button>
    </div>
  )
}
