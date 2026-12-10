import { cn } from '@/lib/utils'

/** Gaya tombol. Target sentuh minimal 44 px (WCAG 2.2 AA). */
export type ButtonVariant = 'primary' | 'secondary' | 'quiet'

export function buttonClass(variant: ButtonVariant = 'primary', extra?: string): string {
  return cn(
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-base font-bold',
    'transition-[color,background-color,transform,box-shadow] duration-100 disabled:cursor-not-allowed disabled:opacity-60',
    // Tombol "timbul" (2.5D): bayangan padat di bawah, turun sedikit saat ditekan.
    variant === 'primary' &&
      'bg-berry text-white shadow-[0_4px_0_var(--color-berry-dark)] hover:bg-berry-dark active:translate-y-[3px] active:shadow-[0_1px_0_var(--color-berry-dark)] disabled:translate-y-0',
    variant === 'secondary' &&
      'border-2 border-ink bg-paper text-ink shadow-[0_3px_0_var(--color-ink)] hover:bg-sky active:translate-y-[2px] active:shadow-[0_1px_0_var(--color-ink)] disabled:translate-y-0',
    variant === 'quiet' && 'px-3 text-ink underline decoration-2 underline-offset-4 hover:bg-sky',
    extra,
  )
}
