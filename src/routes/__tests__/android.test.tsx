import { screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { cekAkhirItems, evaluationItemIds } from '@/content'
import { answerCekAkhir, currentStoryEvent, resolveStoryEvent, startCekAkhir, type JourneyState } from '@/game/journey'
import { withAllStationsDone } from '@/game/__tests__/journeyFixtures'
import { isNativeApp } from '@/lib/platform'
import { t } from '@/lib/text'
import { memoryStorage, renderApp } from './renderApp'

const skipAll = (j: JourneyState) => {
  let cur = j
  while (currentStoryEvent(cur)) cur = resolveStoryEvent(cur, 'lewati')
  return cur
}
const finished = () =>
  cekAkhirItems.reduce(
    (acc, item) => answerCekAkhir(acc, item, { action: item.answerKey, reason: item.reasonKey }),
    startCekAkhir(withAllStationsDone(undefined, skipAll), evaluationItemIds.B),
  )

const setNative = (native: boolean) =>
  Object.defineProperty(globalThis, 'Capacitor', { value: { isNativePlatform: () => native }, configurable: true })

afterEach(() => Reflect.deleteProperty(globalThis, 'Capacitor'))

describe('Aplikasi Android (Capacitor)', () => {
  it('mendeteksi WebView aplikasi tanpa memuat @capacitor/core', () => {
    expect(isNativeApp()).toBe(false)
    setNative(false)
    expect(isNativeApp()).toBe(false)
    setNative(true)
    expect(isNativeApp()).toBe(true)
  })

  it('di aplikasi, ringkasan memakai tombol salin karena WebView tidak mendukung unduhan', async () => {
    Object.assign(URL, { createObjectURL: () => 'blob:x', revokeObjectURL: () => {} })
    setNative(true)
    renderApp('/hasil', memoryStorage(finished()))
    expect(await screen.findByRole('button', { name: t('download.copy') })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: t('download.button') })).toBeNull()
  })

  it('di browser, tombol unduh tetap tersedia', async () => {
    Object.assign(URL, { createObjectURL: () => 'blob:x', revokeObjectURL: () => {} })
    renderApp('/hasil', memoryStorage(finished()))
    expect(await screen.findByRole('button', { name: t('download.button') })).toBeInTheDocument()
  })
})
