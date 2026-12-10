/**
 * Tanda merek MARAI: kepala kereta kartun di dalam lingkaran berry. Rancangan sendiri, tidak meniru
 * livery atau logo operator kereta mana pun (CLAUDE.md › Visual). Dekoratif: nama aplikasi ada di teks.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden focusable="false" className={className}>
      <circle cx="20" cy="20" r="19" fill="var(--color-berry)" />
      <rect x="10" y="9" width="20" height="19" rx="6" fill="var(--color-paper)" />
      <rect x="13" y="12" width="14" height="7" rx="2.5" fill="var(--color-sky-deep)" />
      <circle cx="15" cy="23.5" r="1.8" fill="var(--color-coral)" />
      <circle cx="25" cy="23.5" r="1.8" fill="var(--color-coral)" />
      <path d="M13 28 l-3 4 M27 28 l3 4" stroke="var(--color-paper)" strokeWidth="2.4" strokeLinecap="round" />
      <rect x="8" y="31" width="24" height="2.4" rx="1.2" fill="var(--color-butter)" />
    </svg>
  )
}
