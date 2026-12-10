import { illustrationSlot } from '@/lib/illustrations'
import { cn } from '@/lib/utils'

/**
 * Ilustrasi dari slot di src/content/illustrations.json. Teks alt berasal dari konten
 * (CLAUDE.md › Visual: setiap gambar wajib punya alt berbahasa Indonesia); gambar dekoratif
 * memakai alt kosong agar dilewati pembaca layar.
 */
export function Illustration({ slot, className }: { slot: string; className?: string }) {
  const entry = illustrationSlot(slot)
  if (!entry.url) return null
  return (
    <img
      src={entry.url}
      alt={entry.decorative ? '' : entry.alt}
      className={cn('block h-auto max-w-full select-none', className)}
      draggable={false}
      decoding="async"
    />
  )
}
