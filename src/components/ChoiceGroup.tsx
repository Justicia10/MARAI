import { CircleSlash } from 'lucide-react'
import { t } from '@/lib/text'
import { cn } from '@/lib/utils'

export interface Choice {
  id: string
  text: string
}

/**
 * Kelompok pilihan jawaban (tombol radio). Semua kartu berukuran seragam agar panjang teks
 * tidak menonjol (CLAUDE.md › UI). Pilihan yang sudah dicoba dinonaktifkan dan diberi label teks.
 */
export function ChoiceGroup({
  name,
  legend,
  choices,
  value,
  onChange,
  tried = [],
  disabled = false,
  showIds = true,
}: {
  name: string
  legend: string
  choices: readonly Choice[]
  value: string | null
  onChange: (id: string) => void
  tried?: readonly string[]
  disabled?: boolean
  showIds?: boolean
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-3 text-lg font-extrabold">{legend}</legend>
      <div className="grid auto-rows-fr gap-3">
        {choices.map((c) => {
          const isTried = tried.includes(c.id)
          const isDisabled = disabled || isTried
          const checked = value === c.id
          const inputId = `${name}-${c.id}`
          return (
            <label
              key={c.id}
              htmlFor={inputId}
              className={cn(
                'flex h-full min-h-14 cursor-pointer items-start gap-3 rounded-2xl border-2 p-4',
                'has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus',
                checked ? 'border-berry bg-blush' : 'border-sky-deep bg-paper hover:border-ink',
                isTried && 'cursor-not-allowed border-dashed border-ink-soft bg-paper text-ink-soft hover:border-ink-soft',
                disabled && !isTried && 'cursor-not-allowed',
              )}
            >
              <input
                id={inputId}
                type="radio"
                name={name}
                value={c.id}
                checked={checked}
                disabled={isDisabled}
                onChange={() => onChange(c.id)}
                className="mt-1 size-5 shrink-0 accent-berry"
              />
              <span className="flex flex-col gap-1">
                <span>
                  {showIds && <span className="mr-1 font-extrabold">{c.id}.</span>}
                  {c.text}
                </span>
                {isTried && (
                  <span className="inline-flex items-center gap-1 text-sm font-bold">
                    <CircleSlash aria-hidden className="size-4" />
                    {t('answer.tried')}
                  </span>
                )}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
