import { CheckCircle2, Lightbulb } from 'lucide-react'
import type { ReactNode } from 'react'
import { t } from '@/lib/text'
import { cn } from '@/lib/utils'

/**
 * Umpan balik setelah mengirim jawaban. Hasil ditandai dengan ikon dan teks,
 * bukan warna saja (CLAUDE.md › UI). Diumumkan ke pembaca layar lewat role="status".
 */
export function Feedback({ correct, text, children }: { correct: boolean; text: string; children?: ReactNode }) {
  const Icon = correct ? CheckCircle2 : Lightbulb
  return (
    <div
      role="status"
      className={cn('rounded-2xl border-2 p-4', correct ? 'border-ok bg-sky' : 'border-notyet bg-butter')}
    >
      <p className={cn('flex items-center gap-2 font-extrabold', correct ? 'text-ok' : 'text-notyet')}>
        <Icon aria-hidden className="size-5" />
        {correct ? t('obstacle.correct') : t('obstacle.incorrect')}
      </p>
      <p className="mt-1">{text}</p>
      {children}
    </div>
  )
}
