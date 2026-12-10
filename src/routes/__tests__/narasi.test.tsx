import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fillCharacterNames, storyEvents } from '@/content'
import { currentStoryEvent, departToNext, resolveStoryEvent, type JourneyState } from '@/game/journey'
import { STORAGE_KEY } from '@/game/persistence'
import { SETTINGS_KEY } from '@/game/settings'
import { withAllStationsDone, withStation1Done } from '@/game/__tests__/journeyFixtures'
import { pickIndonesianVoice } from '@/lib/speech'
import { t } from '@/lib/text'
import { memoryStorage, renderApp } from './renderApp'

class FakeUtterance {
  lang = ''
  rate = 1
  voice: unknown = null
  onend: (() => void) | null = null
  onerror: (() => void) | null = null
  constructor(public text: string) {}
}

const voices = [
  { lang: 'en-US', localService: true, name: 'English' },
  { lang: 'id-ID', localService: false, name: 'Indonesia daring' },
  { lang: 'id_ID', localService: true, name: 'Indonesia perangkat' },
]
let spoken: FakeUtterance[]
let synth: { speak: ReturnType<typeof vi.fn>; cancel: ReturnType<typeof vi.fn>; getVoices: () => typeof voices }

beforeEach(() => {
  spoken = []
  synth = { speak: vi.fn((u: FakeUtterance) => void spoken.push(u)), cancel: vi.fn(), getVoices: () => voices }
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true })
  Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: FakeUtterance, configurable: true })
})
afterEach(() => {
  Reflect.deleteProperty(window, 'speechSynthesis')
  Reflect.deleteProperty(window, 'SpeechSynthesisUtterance')
})

const skipAll = (j: JourneyState) => {
  let cur = j
  while (currentStoryEvent(cur)) cur = resolveStoryEvent(cur, 'lewati')
  return cur
}

describe('Pemilihan suara', () => {
  it('mendahulukan suara bahasa Indonesia di perangkat', () => {
    expect(pickIndonesianVoice(voices)?.name).toBe('Indonesia perangkat')
    expect(pickIndonesianVoice(voices.slice(0, 2))?.name).toBe('Indonesia daring')
    expect(pickIndonesianVoice(voices.slice(0, 1))).toBeNull()
  })
})

describe('Narasi suara opsional (Bagian 10 dan 12)', () => {
  it('pesan penutup: tidak diputar otomatis, dibacakan setelah tombol ditekan, berhenti saat bagian berganti', async () => {
    const user = userEvent.setup()
    const storage = memoryStorage(withAllStationsDone(undefined, skipAll))
    renderApp('/harapan', storage)
    await screen.findByText(t('harapan.closing1'))
    expect(synth.speak).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: t('narration.listen') }))
    expect(spoken).toHaveLength(1)
    expect(spoken[0]).toMatchObject({ text: t('harapan.closing1'), lang: 'id-ID', rate: 1 })
    expect((spoken[0]!.voice as { name: string }).name).toBe('Indonesia perangkat')
    expect(screen.getByRole('button', { name: t('narration.stop') })).toBeInTheDocument()

    const cancelsBefore = synth.cancel.mock.calls.length
    await user.click(screen.getByRole('button', { name: t('harapan.next') }))
    expect(synth.cancel.mock.calls.length).toBeGreaterThan(cancelsBefore)
    expect(screen.getByRole('button', { name: t('narration.listen') })).toBeInTheDocument()
  })

  it('tombol Hentikan suara menghentikan narasi; selesai bicara mengembalikan tombol', async () => {
    const user = userEvent.setup()
    renderApp('/harapan', memoryStorage(withAllStationsDone(undefined, skipAll)))
    await user.click(await screen.findByRole('button', { name: t('narration.listen') }))
    await user.click(screen.getByRole('button', { name: t('narration.stop') }))
    expect(synth.cancel).toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: t('narration.listen') }))
    spoken.at(-1)!.onend!()
    expect(await screen.findByRole('button', { name: t('narration.listen') })).toBeInTheDocument()
  })

  it('peristiwa cerita membacakan panel dengan nama karakter', async () => {
    const user = userEvent.setup()
    const event = storyEvents.find((e) => e.id === 'gangguan-kereta')!
    renderApp('/peristiwa', memoryStorage(departToNext(withStation1Done())))
    await user.click(await screen.findByRole('button', { name: t('narration.listen') }))
    expect(spoken[0]!.text).toBe(fillCharacterNames(event.panels[0]!))
  })

  it('kecepatan lambat dan tombol disembunyikan mengikuti Pengaturan; tidak menyentuh kemajuan', async () => {
    const user = userEvent.setup()
    const storage = memoryStorage(withAllStationsDone(undefined, skipAll))
    const before = storage.data.get(STORAGE_KEY)
    renderApp('/pengaturan', storage)
    await user.click(await screen.findByRole('radio', { name: t('settings.narration.slow') }))
    expect(JSON.parse(storage.data.get(SETTINGS_KEY)!)).toMatchObject({ narration: 'lambat' })
    await user.click(screen.getByRole('radio', { name: t('settings.narration.off') }))
    expect(JSON.parse(storage.data.get(SETTINGS_KEY)!)).toMatchObject({ narration: 'mati' })
    expect(storage.data.get(STORAGE_KEY)).toBe(before)
  })

  it('narasi lambat memakai kecepatan lebih rendah', async () => {
    const user = userEvent.setup()
    const storage = memoryStorage(withAllStationsDone(undefined, skipAll))
    storage.setItem(SETTINGS_KEY, '{"motion":"ikuti-perangkat","narration":"lambat"}')
    renderApp('/harapan', storage)
    await user.click(await screen.findByRole('button', { name: t('narration.listen') }))
    expect(spoken[0]!.rate).toBeLessThan(1)
  })

  it('narasi dimatikan: tombol Dengarkan tidak tampil', async () => {
    const storage = memoryStorage(withAllStationsDone(undefined, skipAll))
    storage.setItem(SETTINGS_KEY, '{"motion":"ikuti-perangkat","narration":"mati"}')
    renderApp('/harapan', storage)
    await screen.findByText(t('harapan.closing1'))
    expect(screen.queryByRole('button', { name: t('narration.listen') })).toBeNull()
  })

  it('browser tanpa dukungan suara: tombol tidak tampil, Pengaturan menjelaskan', async () => {
    Reflect.deleteProperty(window, 'speechSynthesis')
    renderApp('/pengaturan', memoryStorage())
    expect(await screen.findByText(t('settings.narration.unsupported'))).toBeInTheDocument()
    expect(screen.queryByRole('radio', { name: t('settings.narration.slow') })).toBeNull()
  })
})
