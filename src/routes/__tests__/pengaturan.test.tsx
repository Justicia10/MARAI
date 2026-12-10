import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { STORAGE_KEY } from '@/game/persistence'
import { SETTINGS_KEY } from '@/game/settings'
import { currentStoryEvent, departToNext, enterStation, resolveStoryEvent, type JourneyState } from '@/game/journey'
import { S1_IDS, answer, withCekAwalDone, withStation1Done } from '@/game/__tests__/journeyFixtures'
import { findObstacle } from '@/lib/stations'
import { t } from '@/lib/text'
import { memoryStorage, renderApp } from './renderApp'

const r1Fixture = findObstacle('S1-R1')!.obstacle
const inStation1Fixture = () => enterStation(withCekAwalDone(), 1, S1_IDS)
const skipAll = (j: JourneyState) => {
  let cur = j
  while (currentStoryEvent(cur)) cur = resolveStoryEvent(cur, 'lewati')
  return cur
}
const shell = (container: HTMLElement) => container.querySelector('[data-motion]')!

describe('Pengaturan gerak', () => {
  it('dapat dibuka dari tautan di kaki halaman, tanpa perjalanan', async () => {
    const user = userEvent.setup()
    renderApp('/bantuan', memoryStorage())
    await user.click(await screen.findByRole('link', { name: t('settings.link') }))
    expect(await screen.findByRole('heading', { level: 1, name: t('settings.title') })).toBeInTheDocument()
    expect(screen.getByText(t('settings.sound.body'))).toBeInTheDocument()
  })

  it('mematikan animasi mengubah kerangka aplikasi dan disimpan terpisah dari kemajuan', async () => {
    const user = userEvent.setup()
    const storage = memoryStorage(inStation1Fixture())
    const before = storage.data.get(STORAGE_KEY)
    const { container } = renderApp('/pengaturan', storage)
    await screen.findByRole('heading', { level: 1, name: t('settings.title') })
    expect(shell(container).getAttribute('data-motion')).toBe('on')

    await user.click(screen.getByRole('radio', { name: t('settings.motion.off') }))
    expect(shell(container).getAttribute('data-motion')).toBe('off')
    expect(screen.getByRole('status')).toHaveTextContent(t('settings.motion.nowOff'))
    expect(storage.data.get(SETTINGS_KEY)).toBe('{"motion":"mati","narration":"normal"}')
    expect(storage.data.get(STORAGE_KEY)).toBe(before)
  })

  it('pilihan tersimpan dipakai saat aplikasi dibuka lagi', async () => {
    const storage = memoryStorage()
    storage.setItem(SETTINGS_KEY, '{"motion":"mati"}')
    const { container } = renderApp('/pengaturan', storage)
    expect(await screen.findByRole('radio', { name: t('settings.motion.off') })).toBeChecked()
    expect(shell(container).getAttribute('data-motion')).toBe('off')
  })

  it('animasi hanya kelas tambahan: Halte Jeda dan gempa tetap memuat isi yang sama', async () => {
    const storage = memoryStorage(answer(inStation1Fixture(), r1Fixture, ['keliru', 'keliru']))
    storage.setItem(SETTINGS_KEY, '{"motion":"mati"}')
    renderApp('/rintangan/S1-R1', storage)
    expect(await screen.findByRole('heading', { name: t('halte.title') })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: t('halte.retry') })).toBeInTheDocument()
  })

  it('guncangan hanya pada panel pertama gempa ringan', async () => {
    const user = userEvent.setup()
    const j = enterStation(skipAll(departToNext(withStation1Done())), 2, ['S2-R1', 'S2-R2', 'S2-R3'])
    const { container } = renderApp('/peristiwa', memoryStorage(j))
    await screen.findByRole('heading', { level: 1 })
    expect(container.querySelectorAll('.motion-shake')).toHaveLength(1)
    await user.click(screen.getByRole('button', { name: t('story.next') }))
    expect(container.querySelectorAll('.motion-shake')).toHaveLength(0)
  })
})
