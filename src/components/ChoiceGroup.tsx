import { Check, CircleSlash } from 'lucide-react'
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
                'flex h-full min-h-14 cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 transition-[border-color,background-color,box-shadow,transform] duration-100',
                'has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus',
                checked
                  ? 'translate-y-[2px] border-berry bg-blush shadow-[0_2px_0_var(--color-berry)]'
                  : 'border-sky-deep bg-paper ledge-sky hover:border-ink hover:shadow-[0_4px_0_var(--color-ink)]',
                isTried &&
                  'translate-y-0 cursor-not-allowed border-dashed border-ink-soft bg-paper text-ink-soft shadow-none hover:border-ink-soft hover:shadow-none',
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
                className="peer sr-only"
              />
              {/* Penanda pilihan: huruf/nomor dalam lingkaran; terisi berry dengan tanda centang saat dipilih (bukan warna saja). */}
              <span
                aria-hidden
                className={cn(
                  'mt-0.5 grid size-8 shrink-0 place-items-center rounded-full border-2 text-sm font-extrabold',
                  checked ? 'border-berry bg-berry text-white' : 'border-ink-soft bg-paper text-ink',
                  isTried && 'border-dashed border-ink-soft bg-paper text-ink-soft',
                )}
              >
                {checked ? <Check className="size-4" strokeWidth={3} /> : showIds ? c.id : null}
              </span>
              <span className="flex flex-col gap-1 pt-0.5">
                <span>
                  {showIds && <span className="sr-only">{c.id}. </span>}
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
