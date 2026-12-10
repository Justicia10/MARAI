import { createFileRoute } from '@tanstack/react-router'
import { PageHeading } from '@/components/ui/PageHeading'
import type { MotionSetting } from '@/game/settings'
import { t, type UiKey } from '@/lib/text'
import { cn } from '@/lib/utils'
import { useSettings } from '@/state/settings'

export const Route = createFileRoute('/pengaturan')({ component: Pengaturan })

const MOTION_CHOICES: readonly [MotionSetting, UiKey][] = [
  ['ikuti-perangkat', 'settings.motion.device'],
  ['nyala', 'settings.motion.on'],
  ['mati', 'settings.motion.off'],
]

/**
 * Pengaturan gerak dan suara (Bagian 12 dan 13): animasi guncangan dan kereta melambat dapat
 * dimatikan; bawaannya mengikuti prefers-reduced-motion. MARAI tidak memutar suara, dan semua
 * narasi tampil sebagai teks.
 */
function Pengaturan() {
  const { settings, setMotion, motionOn, prefersReducedMotion } = useSettings()
  return (
    <div className="space-y-6">
      <PageHeading>{t('settings.title')}</PageHeading>
      <fieldset className="min-w-0 space-y-3">
        <legend className="mb-1 text-lg font-extrabold">{t('settings.motion.title')}</legend>
        <p className="text-ink-soft">{t('settings.motion.body')}</p>
        <div className="flex flex-col gap-2">
          {MOTION_CHOICES.map(([value, label]) => (
            <label
              key={value}
              className={cn(
                'flex min-h-11 cursor-pointer items-center gap-2 rounded-2xl border-2 px-4 py-2 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-berry',
                settings.motion === value ? 'border-ink bg-blush font-bold' : 'border-sky-deep bg-paper',
              )}
            >
              <input
                type="radio"
                name="motion"
                value={value}
                checked={settings.motion === value}
                onChange={() => setMotion(value)}
                className="size-4 accent-berry"
              />
              {t(label)}
            </label>
          ))}
        </div>
        <p role="status" className="rounded-2xl bg-sky p-3">
          {motionOn ? t('settings.motion.nowOn') : t('settings.motion.nowOff')}
          {settings.motion === 'ikuti-perangkat' && prefersReducedMotion ? ` ${t('settings.motion.deviceReduced')}` : ''}
        </p>
      </fieldset>
      <section className="space-y-1">
        <h2 className="text-lg font-extrabold">{t('settings.sound.title')}</h2>
        <p>{t('settings.sound.body')}</p>
      </section>
      <p className="text-sm text-ink-soft">{t('settings.stored')}</p>
    </div>
  )
}
