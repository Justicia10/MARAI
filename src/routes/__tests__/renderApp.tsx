import { RouterProvider, createMemoryHistory, createRouter } from '@tanstack/react-router'
import { render } from '@testing-library/react'
import { routeTree } from '@/routeTree.gen'
import type { JourneyState } from '@/game/journey'
import { STORAGE_KEY, serializeJourney } from '@/game/persistence'
import type { KeyValueStorage } from '@/lib/storage'
import { JourneyProvider } from '@/state/journey'
import { SettingsProvider } from '@/state/settings'

/** Penyimpanan di memori untuk test (tanpa localStorage asli). */
export function memoryStorage(initial?: JourneyState): KeyValueStorage & { data: Map<string, string> } {
  const data = new Map<string, string>()
  if (initial) data.set(STORAGE_KEY, serializeJourney(initial))
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  }
}

/** Merender seluruh aplikasi pada `path` dengan state perjalanan tertentu. */
export function renderApp(path: string, storage: KeyValueStorage) {
  const router = createRouter({ routeTree, history: createMemoryHistory({ initialEntries: [path] }) })
  const utils = render(
    <SettingsProvider storage={storage}>
      <JourneyProvider storage={storage}>
        <RouterProvider router={router} />
      </JourneyProvider>
    </SettingsProvider>,
  )
  return { ...utils, router }
}
