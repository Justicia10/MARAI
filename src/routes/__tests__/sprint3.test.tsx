import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { helpContacts, library, storyEvents } from '@/content'
import { currentStoryEvent, departToNext } from '@/game/journey'
import { STORAGE_KEY, parseStoredJourney } from '@/game/persistence'
import { withStation1Done } from '@/game/__tests__/journeyFixtures'
import { findObstacle } from '@/lib/stations'
import { t } from '@/lib/text'
import { memoryStorage, renderApp } from './renderApp'

const stored = (s: ReturnType<typeof memoryStorage>) => parseStoredJourney(s.data.get(STORAGE_KEY) ?? null)!
const gangguan = storyEvents.find((e) => e.id === 'gangguan-kereta')!

describe('Gangguan kereta (aturan 5 dan 6)', () => {
  it('muncul setelah pemain memilih berangkat dari ringkasan Stasiun 1', async () => {
    const user = userEvent.setup()
    const storage = memoryStorage(withStation1Done())
    renderApp('/ringkasan/1', storage)
    // Belum ada adegan sebelum pemain berangkat.
    expect(currentStoryEvent(stored(storage))).toBeNull()
    await user.click(await screen.findByRole('button', { name: t('summary.depart', { stasiun: 'Bandung' }) }))
    expect(await screen.findByRole('heading', { level: 1, name: gangguan.title })).toBeInTheDocument()
    expect(screen.getByText(t('story.progress', { nomor: 1, total: 3 }))).toBeInTheDocument()
  })

  it('Lewati adegan tidak mengubah stasiun, poin, maupun posisi', async () => {
    const user = userEvent.setup()
    const before = departToNext(withStation1Done())
    const storage = memoryStorage(before)
    renderApp('/peristiwa', storage)
    await user.click(await screen.findByRole('button', { name: t('story.skip') }))
    expect(await screen.findByRole('heading', { level: 1, name: t('map.title') })).toBeInTheDocument()
    const after = stored(storage)
    expect(after.stations).toEqual(before.stations)
    expect(after.position).toBe(before.position)
    expect(after.storyEventQueue).toEqual([])
    expect(after.storyEventsSeen).toEqual(['gangguan-kereta'])
  })

  it('ketiga panel dapat dibaca berurutan, lalu pesan penutup', async () => {
    const user = userEvent.setup()
    renderApp('/peristiwa', memoryStorage(departToNext(withStation1Done())))
    await screen.findByRole('heading', { level: 1, name: gangguan.title })
    await user.click(screen.getByRole('button', { name: t('story.next') }))
    await user.click(screen.getByRole('button', { name: t('story.next') }))
    expect(screen.getByText(gangguan.message)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: t('story.skip') })).toBeNull()
    await user.click(screen.getByRole('button', { name: t('story.done') }))
    expect(await screen.findByRole('heading', { level: 1, name: t('map.title') })).toBeInTheDocument()
  })

  it('peta dan rintangan mengalihkan ke adegan yang masih tertunda', async () => {
    renderApp('/peta', memoryStorage(departToNext(withStation1Done())))
    expect(await screen.findByRole('heading', { level: 1, name: gangguan.title })).toBeInTheDocument()
  })
})

describe('Latihan ulang (aturan 2 dan 7; spesifikasi butir 12)', () => {
  it('jawaban latihan tidak disimpan dan tidak mengubah perjalanan', async () => {
    const user = userEvent.setup()
    const storage = memoryStorage(withStation1Done())
    const saved = storage.data.get(STORAGE_KEY)
    renderApp('/latihan/1', storage)

    await user.click(await screen.findByRole('button', { name: t('practice.start') }))
    const r1 = findObstacle('S1-R1')!.obstacle
    expect(await screen.findByRole('heading', { level: 1, name: r1.title })).toBeInTheDocument()
    expect(screen.getByText(t('practice.badge'))).toBeInTheDocument()

    const wrong = r1.options.find((o) => o.id !== r1.answerKey)!
    await user.click(screen.getByRole('radio', { name: new RegExp(wrong.text.slice(0, 30)) }))
    await user.click(screen.getByRole('button', { name: t('obstacle.submit') }))
    expect(await screen.findByText(wrong.feedback)).toBeInTheDocument()
    expect(storage.data.get(STORAGE_KEY)).toBe(saved)
  })

  it('hasil latihan ditampilkan dengan teks dari spesifikasi', async () => {
    const user = userEvent.setup()
    renderApp('/latihan/1', memoryStorage(withStation1Done()))
    await user.click(await screen.findByRole('button', { name: t('practice.start') }))
    for (const id of ['S1-R1', 'S1-R2', 'S1-R3']) {
      const o = findObstacle(id)!.obstacle
      if (o.topicWarning) await user.click(await screen.findByRole('button', { name: t('topic.warning.continue') }))
      const answerKey = o.options.find((x) => x.id === o.answerKey)!
      const reasonKey = o.reasons.find((x) => x.id === o.reasonKey)!
      await user.click(await screen.findByRole('radio', { name: new RegExp(answerKey.text.slice(0, 30)) }))
      await user.click(screen.getByRole('button', { name: t('obstacle.submit') }))
      await user.click(await screen.findByRole('button', { name: t('obstacle.toReason') }))
      await user.click(screen.getByRole('radio', { name: new RegExp(reasonKey.text.slice(0, 30)) }))
      await user.click(screen.getByRole('button', { name: t('obstacle.submit') }))
      const next = screen.queryByRole('button', { name: t('obstacle.next') })
      await user.click(next ?? screen.getByRole('button', { name: t('practice.toResult') }))
    }
    expect(await screen.findByText(t('practice.result', { benar: 3, total: 3 }))).toBeInTheDocument()
  })

  it('belum tersedia sebelum tiket stasiun didapat', async () => {
    const { withCekAwalDone } = await import('@/game/__tests__/journeyFixtures')
    renderApp('/latihan/1', memoryStorage(withCekAwalDone()))
    expect(await screen.findByRole('heading', { level: 1, name: t('map.title') })).toBeInTheDocument()
  })
})

describe('Pustaka dan Bantuan', () => {
  it('Pustaka dapat dibuka tanpa perjalanan; ayat dengan terjemahan dan sumbernya', async () => {
    renderApp('/pustaka', memoryStorage())
    expect(await screen.findByRole('heading', { level: 1, name: t('library.title') })).toBeInTheDocument()
    expect(screen.getByText(findObstacle('S1-R1')!.obstacle.halteCard.title)).toBeInTheDocument()
    expect(screen.getByText(t('library.versesNote'))).toBeInTheDocument()
    for (const v of library.verses) expect(screen.getByText(v.translation!)).toBeInTheDocument()
  })

  it('layanan perempuan dan anak menyebut layanan untuk laki-laki dewasa (spesifikasi butir 13)', async () => {
    renderApp('/bantuan', memoryStorage())
    await screen.findByRole('heading', { level: 1, name: t('help.title') })
    const names = helpContacts.filter((c) => c.audience === 'semua').map((c) => c.name)
    const notes = screen.getAllByText(/Laki-laki dewasa dapat menghubungi/)
    expect(notes).toHaveLength(helpContacts.filter((c) => c.audience === 'perempuan-dan-anak').length)
    for (const note of notes) for (const name of names) expect(note.textContent).toContain(name)
  })

  it('Healing119 ditampilkan dengan ekstensi 8 dan tautan telepon 119', async () => {
    renderApp('/bantuan', memoryStorage())
    const call = await screen.findByRole('link', { name: t('help.call', { nomor: '119 ekstensi 8' }) })
    expect(call).toHaveAttribute('href', 'tel:119')
  })
})
