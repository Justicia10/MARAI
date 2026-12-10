import { useEffect, useRef, type ReactNode } from 'react'

/**
 * Judul halaman. Fokus dipindah ke judul saat halaman dibuka, agar pengguna
 * papan ketik dan pembaca layar tahu halaman sudah berganti.
 */
export function PageHeading({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    ref.current?.focus({ preventScroll: false })
  }, [])
  return (
    <h1 ref={ref} tabIndex={-1} className={className ?? 'text-[1.75rem] leading-[1.15] font-extrabold tracking-tight sm:text-[2.25rem]'}>
      {children}
    </h1>
  )
}
