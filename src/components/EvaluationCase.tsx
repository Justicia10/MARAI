import { useState } from 'react'
import { ChoiceGroup } from '@/components/ChoiceGroup'
import { buttonClass } from '@/components/ui/button'
import { PageHeading } from '@/components/ui/PageHeading'
import type { EvaluationItem } from '@/content/schema'
import type { EvaluationAnswer } from '@/game/evaluation'
import { t } from '@/lib/text'

/**
 * Satu kasus Cek Awal / Cek Akhir (aturan 9; spesifikasi butir 4): tindakan dan alasan
 * sama-sama wajib, dijawab satu kali, tanpa umpan balik per kasus.
 */
export function EvaluationCase({
  title,
  item,
  index,
  total,
  intro,
  onSubmit,
}: {
  title: string
  item: EvaluationItem
  index: number
  total: number
  intro?: string | undefined
  onSubmit: (answer: EvaluationAnswer) => void
}) {
  const [action, setAction] = useState<string | null>(null)
  const [reason, setReason] = useState<string | null>(null)
  const [hint, setHint] = useState(false)

  const submit = () => {
    if (!action || !reason) {
      setHint(true)
      return
    }
    onSubmit({ action, reason })
    setAction(null)
    setReason(null)
    setHint(false)
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <PageHeading key={item.id}>{title}</PageHeading>
        <p className="font-bold text-ink-soft">{t('cekAwal.progress', { nomor: index + 1, total })}</p>
        <div
          className="h-2 overflow-hidden rounded-full bg-sky"
          role="progressbar"
          aria-label={title}
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={index}
        >
          <div className="h-full rounded-full bg-berry" style={{ width: `${(index / total) * 100}%` }} />
        </div>
      </div>
      {intro && <p className="rounded-2xl bg-sky p-4">{intro}</p>}

      <p className="rounded-2xl border-2 border-blush-deep bg-blush ledge-blush p-4 text-lg">{item.case}</p>

      <form
        className="space-y-6"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <ChoiceGroup name={`aksi-${item.id}`} legend={t('cekAwal.action')} choices={item.options} value={action} onChange={setAction} />
        <ChoiceGroup
          name={`alasan-${item.id}`}
          legend={t('cekAwal.reason')}
          choices={item.reasons}
          value={reason}
          onChange={setReason}
        />
        {hint && (
          <p role="alert" className="font-bold text-notyet">
            {t('cekAwal.needBoth')}
          </p>
        )}
        <button type="submit" className={buttonClass('primary')}>
          {t('cekAwal.submit')}
        </button>
      </form>
    </div>
  )
}
