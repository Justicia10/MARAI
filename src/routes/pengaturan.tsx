import { createFileRoute } from '@tanstack/react-router'
import { PageHeading } from '@/components/ui/PageHeading'
import { useEffect, useState } from 'react'
import type { MotionSetting, NarrationSetting } from '@/game/settings'
import { getSynth, hasIndonesianVoice } from '@/lib/speech'
import { t, type UiKey } from '@/lib/text'
import { cn } from '@/lib/utils'
import { useSettings } from '@/state/settings'

export const Route = createFileRoute('/pengaturan')({ component: Pengaturan })

const MOTION_CHOICES: readonly [MotionSetting, UiKey][] = [
  ['ikuti-perangkat', 'settings.motion.device'],
  ['nyala', 'settings.motion.on'],
  ['mati', 'settings.motion.off'],
]

const NARRATION_CHOICES: readonly [NarrationSetting, UiKey][] = [
  ['normal', 'settings.narration.normal'],
  ['lambat', 'settings.narration.slow'],
  ['mati', 'settings.narration.off'],
]

const choiceClass = (active: boolean) =>
  cn(
    'flex min-h-11 cursor-pointer items-center gap-2 rounded-2xl border-2 px-4 py-2 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-berry',
    active ? 'border-ink bg-blush font-bold' : 'border-sky-deep bg-paper',
  )

/** Narasi suara opsional (Bagian 10 dan 12): tombol Dengarkan, kecepatan, atau disembunyikan. */
function NarrationSettings() {
  const { settings, setNarration } = useSettings()
  const [synth] = useState(getSynth)
  const [hasVoice, setHasVoice] = useState(() => (synth ? hasIndonesianVoice(synth.getVoices()) : false))
  // Daftar suara di sebagian browser baru tersedia setelah peristiwa voiceschanged.
  useEffect(() => {
    if (!synth || !('addEventListener' in synth)) return
    const target = synth as SpeechSynthesis
    const onChange = () => setHasVoice(hasIndonesianVoice(target.getVoices()))
    target.addEventListener('voiceschanged', onChange)
    return () => target.removeEventListener('voiceschanged', onChange)
  }, [synth])

  return (
    <fieldset className="min-w-0 space-y-3">
      <legend className="mb-1 text-lg font-extrabold">{t('settings.sound.title')}</legend>
      <p className="text-ink-soft">{t('settings.sound.body')}</p>
      {synth ? (
        <>
          <div className="flex flex-col gap-2">
            {NARRATION_CHOICES.map(([value, label]) => (
              <label key={value} className={choiceClass(settings.narration === value)}>
                <input
                  type="radio"
                  name="narration"
                  value={value}
                  checked={settings.narration === value}
                  onChange={() => setNarration(value)}
                  className="size-4 accent-berry"
                />
                {t(label)}
              </label>
            ))}
          </div>
          <p className="text-sm text-ink-soft">{t('settings.narration.voice')}</p>
          {!hasVoice && <p className="rounded-2xl bg-butter p-3 text-sm">{t('settings.narration.noVoice')}</p>}
        </>
      ) : (
        <p className="rounded-2xl bg-butter p-3">{t('settings.narration.unsupported')}</p>
      )}
    </fieldset>
  )
}

/**
 * Pengaturan gerak dan suara (Bagian 12 dan 13): animasi guncangan dan kereta melambat dapat
 * dimatikan; bawaannya mengikuti prefers-reduced-motion. Narasi suara hanya diputar lewat tombol
 * Dengarkan, dan semua narasi tetap tampil sebagai teks.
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
            <label key={value} className={choiceClass(settings.motion === value)}>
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
      <NarrationSettings />
      <p className="text-sm text-ink-soft">{t('settings.stored')}</p>
    </div>
  )
}
