/** URL file ilustrasi per slot (src/content/illustrations.json). */
import { illustrations } from '@/content'

const files = import.meta.glob<string>('/src/assets/ilustrasi/*.{svg,webp,png}', {
  eager: true,
  query: '?url',
  import: 'default',
})

export function illustrationSlot(slot: string) {
  const entry = illustrations.find((s) => s.id === slot)
  if (!entry) throw new Error(`Slot ilustrasi "${slot}" tidak ada di illustrations.json`)
  return { ...entry, url: files[`/src/assets/ilustrasi/${entry.file}`] }
}
