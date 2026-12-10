/**
 * Pengaturan kenyamanan untuk React. Logika ada di src/game/settings.ts; penyimpanan lewat src/lib/storage.ts.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { isMotionEnabled, type MotionSetting, type NarrationSetting, type Settings } from '@/game/settings'
import { loadSettings, saveSettings, type KeyValueStorage } from '@/lib/storage'

interface SettingsContextValue {
  settings: Settings
  setMotion: (motion: MotionSetting) => void
  setNarration: (narration: NarrationSetting) => void
  /** Hasil akhir: pengaturan pemain digabung dengan prefers-reduced-motion. */
  motionOn: boolean
  prefersReducedMotion: boolean
}

const SettingsContext = createContext<SettingsContextValue | null>(null)

const REDUCED_QUERY = '(prefers-reduced-motion: reduce)'

function readReduced(): boolean {
  try {
    return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(REDUCED_QUERY).matches
  } catch {
    return false
  }
}

export function SettingsProvider({ children, storage }: { children: ReactNode; storage?: KeyValueStorage | null }) {
  const [settings, setSettings] = useState<Settings>(() => (storage === undefined ? loadSettings() : loadSettings(storage)))
  const [prefersReducedMotion, setReduced] = useState(readReduced)

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    const mql = window.matchMedia(REDUCED_QUERY)
    const onChange = () => setReduced(mql.matches)
    mql.addEventListener?.('change', onChange)
    return () => mql.removeEventListener?.('change', onChange)
  }, [])

  const update = useCallback(
    (patch: Partial<Settings>) => {
      const next = { ...settings, ...patch }
      setSettings(next)
      if (storage === undefined) saveSettings(next)
      else saveSettings(next, storage)
    },
    [settings, storage],
  )
  const setMotion = useCallback((motion: MotionSetting) => update({ motion }), [update])
  const setNarration = useCallback((narration: NarrationSetting) => update({ narration }), [update])

  const value = useMemo(
    () => ({
      settings,
      setMotion,
      setNarration,
      motionOn: isMotionEnabled(settings, prefersReducedMotion),
      prefersReducedMotion,
    }),
    [settings, setMotion, setNarration, prefersReducedMotion],
  )
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('useSettings harus dipakai di dalam SettingsProvider')
  return ctx
}
