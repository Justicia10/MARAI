import { Users } from 'lucide-react'
import { useState } from 'react'
import { buttonClass } from '@/components/ui/button'
import { t, type UiKey } from '@/lib/text'

/** Langkah diskusi bergiliran; teksnya umum untuk semua rintangan (ui-text.json). */
const STEPS: readonly UiKey[] = ['turns.step1', 'turns.step2', 'turns.step3']

/**
 * Diskusi bergiliran di satu perangkat (Bagian 12): dua orang bergantian menyampaikan pandangan
 * tanpa akun pasangan. Tidak ada isian teks dan tidak ada yang disimpan; langkah hanya ada di memori.
 */
export function TurnTaking() {
  const [step, setStep] = useState<number | null>(null)
  const done = step !== null && step >= STEPS.length

  return (
    <section aria-labelledby="diskusi-bergiliran" className="space-y-3 rounded-2xl bg-blush p-4">
      <h3 id="diskusi-bergiliran" className="flex items-center gap-2 font-extrabold">
        <Users aria-hidden className="size-5" />
        {t('turns.title')}
      </h3>
      <p className="text-sm">{t('turns.intro')}</p>
      {step === null ? (
        <button type="button" className={buttonClass('secondary')} onClick={() => setStep(0)}>
          {t('turns.start')}
        </button>
      ) : (
        <div className="space-y-3">
          <p aria-live="polite" className="rounded-2xl bg-paper p-3">
            {done ? (
              t('turns.done')
            ) : (
              <>
                <span className="block font-extrabold">{t('turns.progress', { nomor: step + 1, total: STEPS.length })}</span>
                {t(STEPS[step]!)}
              </>
            )}
          </p>
          {done ? (
            <button type="button" className={buttonClass('quiet', 'px-0')} onClick={() => setStep(0)}>
              {t('turns.again')}
            </button>
          ) : (
            <button type="button" className={buttonClass('secondary')} onClick={() => setStep(step + 1)}>
              {step < STEPS.length - 1 ? t('turns.next') : t('turns.finish')}
            </button>
          )}
        </div>
      )}
    </section>
  )
}
