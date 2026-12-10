/**
 * State perjalanan untuk React. Logika ada di src/game (fungsi murni); file ini hanya
 * menyimpan state terakhir dan menulisnya ke localStorage lewat src/lib/storage.ts.
 */
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { contentConfig, evaluationItemIds } from '@/content'
import { chooseCekAwalSet } from '@/game/evaluation'
import { NEW_JOURNEY_CONFIRMATION, createJourney, startNewJourney, type JourneyState } from '@/game/journey'
import { clearJourney, loadJourney, saveJourney, type KeyValueStorage } from '@/lib/storage'

interface JourneyContextValue {
  journey: JourneyState | null
  /** false bila penyimpanan terakhir gagal (mis. localStorage tidak tersedia). */
  storageOk: boolean
  /** Menyimpan state baru hasil fungsi murni di src/game. */
  save: (next: JourneyState) => void
  /** Memulai perjalanan pertama (belum ada kemajuan). */
  begin: () => JourneyState
  /** Memulai perjalanan baru dan menghapus kemajuan lama; wajib konfirmasi (aturan 11). */
  restart: (confirmation: string) => JourneyState
}

const JourneyContext = createContext<JourneyContextValue | null>(null)

export function JourneyProvider({
  children,
  storage,
}: {
  children: ReactNode
  /** Untuk test; bawaan memakai localStorage. */
  storage?: KeyValueStorage | null
}) {
  const [journey, setJourney] = useState<JourneyState | null>(() =>
    storage === undefined ? loadJourney() : loadJourney(storage),
  )
  const [storageOk, setStorageOk] = useState(true)

  const save = useCallback(
    (next: JourneyState) => {
      setJourney(next)
      setStorageOk(storage === undefined ? saveJourney(next) : saveJourney(next, storage))
    },
    [storage],
  )

  const begin = useCallback(() => {
    if (journey) throw new Error('Perjalanan sudah ada; gunakan restart dengan konfirmasi')
    const set = chooseCekAwalSet(contentConfig.researchSetOrder, Math.random)
    const next = createJourney(evaluationItemIds[set], set)
    save(next)
    return next
  }, [journey, save])

  const restart = useCallback(
    (confirmation: string) => {
      const set = chooseCekAwalSet(contentConfig.researchSetOrder, Math.random)
      const next = startNewJourney(confirmation, evaluationItemIds[set], set)
      if (storage === undefined) clearJourney(NEW_JOURNEY_CONFIRMATION)
      else clearJourney(NEW_JOURNEY_CONFIRMATION, storage)
      save(next)
      return next
    },
    [save, storage],
  )

  const value = useMemo(() => ({ journey, storageOk, save, begin, restart }), [journey, storageOk, save, begin, restart])
  return <JourneyContext.Provider value={value}>{children}</JourneyContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useJourney(): JourneyContextValue {
  const ctx = useContext(JourneyContext)
  if (!ctx) throw new Error('useJourney harus dipakai di dalam JourneyProvider')
  return ctx
}
