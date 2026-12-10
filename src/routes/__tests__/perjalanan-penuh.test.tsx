import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { cekAkhirItems, cekAwalItems, places, storyEvents } from '@/content'
import { getStation } from '@/game/journey'
import { hasTicket } from '@/game/progress'
import { MAX_TOTAL_POINTS, stationPoints } from '@/game/scoring'
import type { Obstacle } from '@/content/schema'
import { STORAGE_KEY, parseStoredJourney } from '@/game/persistence'
import { stationContent } from '@/lib/stations'
import { t } from '@/lib/text'
import { memoryStorage, renderApp } from './renderApp'

/**
 * Uji perjalanan penuh lewat layar (Bagian 14C): Mulai → Cek Awal → empat stasiun (termasuk jawaban
 * keliru, Halte Jeda, dan pemulihan) → Stasiun Harapan → Cek Akhir → hasil, refleksi, dan lencana.
 * Semua langkah dilakukan dengan mengeklik tombol, seperti pemain.
 */
type User = ReturnType<typeof userEvent.setup>

const stored = (s: ReturnType<typeof memoryStorage>) => parseStoredJourney(s.data.get(STORAGE_KEY) ?? null)!
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const radio = (text: string) => screen.getByRole('radio', { name: new RegExp(escape(text)) })

async function submit(user: User, text: string) {
  await user.click(radio(text))
  await user.click(screen.getByRole('button', { name: t('obstacle.submit') }))
}

/** Membaca adegan peristiwa cerita panel demi panel, lalu melanjutkan perjalanan. */
async function readStoryEvent(user: User, id: string) {
  const event = storyEvents.find((e) => e.id === id)!
  expect(await screen.findByRole('heading', { level: 1, name: event.title })).toBeInTheDocument()
  for (let i = 1; i < event.panels.length; i++) await user.click(screen.getByRole('button', { name: t('story.next') }))
  await user.click(await screen.findByRole('button', { name: t('story.done') }))
}

/**
 * Menyelesaikan satu rintangan. `stumble` = dua tindakan keliru berturut-turut (→ Halte Jeda, lalu
 * coba lagi) sebelum menjawab benar; selain itu dijawab benar pada percobaan pertama.
 */
async function solve(user: User, o: Obstacle, stumble: boolean) {
  if (o.topicWarning) {
    // Topik sensitif: pemberitahuan dulu, lalu pemain memilih kasus utama.
    await screen.findByRole('heading', { level: 1, name: t('topic.warning.title') })
    await user.click(screen.getByRole('button', { name: t('topic.warning.continue') }))
  }
  await screen.findByRole('heading', { level: 1, name: o.title })
  await screen.findByText(o.case)
  if (stumble) {
    const wrong = o.options.filter((x) => x.id !== o.answerKey).slice(0, 2)
    for (const w of wrong) await submit(user, w.text)
    expect(await screen.findByRole('heading', { level: 1, name: t('halte.title') })).toBeInTheDocument()
    expect(screen.getByText(o.halteCard.title)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: t('halte.retry') }))
    // Kembali ke rintangan aktif, bukan ke awal stasiun (aturan 4).
    expect(await screen.findByRole('heading', { level: 1, name: o.title })).toBeInTheDocument()
    expect(screen.getByText(t('obstacle.stepAction'))).toBeInTheDocument()
  }
  await submit(user, o.options.find((x) => x.id === o.answerKey)!.text)
  await user.click(await screen.findByRole('button', { name: t('obstacle.toReason') }))
  await submit(user, o.reasons.find((x) => x.id === o.reasonKey)!.text)
  expect(await screen.findByRole('heading', { name: t('obstacle.discussion') })).toBeInTheDocument()
}

describe('Perjalanan penuh lewat layar (Bagian 14C)', () => {
  it('dari Mulai sampai lencana, dengan jawaban keliru, Halte Jeda, dan pemulihan', { timeout: 60_000 }, async () => {
    const user = userEvent.setup()
    const storage = memoryStorage()
    renderApp('/', storage)

    // Mulai → Cek Awal (jawaban pertama dipakai; tanpa umpan balik, aturan 9).
    await user.click(await screen.findByRole('button', { name: t('start.begin') }))
    for (const item of cekAwalItems) {
      await screen.findByText(item.case)
      const radios = screen.getAllByRole('radio')
      await user.click(radios[0]!)
      await user.click(radios[item.options.length]!)
      await user.click(screen.getByRole('button', { name: t('cekAwal.submit') }))
    }
    expect(await screen.findByRole('heading', { level: 1, name: t('cekAwal.doneTitle') })).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: t('station.toMap') }))

    for (const n of [1, 2, 3, 4] as const) {
      const content = stationContent(n)!
      const place = places.stations[n - 1]!
      await user.click(await screen.findByRole('button', { name: t('map.enter', { stasiun: place.stationName }) }))
      if (n === 2) await readStoryEvent(user, 'gempa-ringan')

      // Pembuka stasiun: materi singkat, lalu rintangan pertama.
      await screen.findByRole('heading', { name: t('station.material') })
      await user.click(screen.getByRole('button', { name: t('station.showAll') }))
      await user.click(screen.getByRole('button', { name: t('station.begin') }))

      for (const [i, o] of content.obstacles.entries()) {
        // Rintangan pertama Stasiun 1 dan Stasiun 3 dijawab keliru dua kali dulu.
        await solve(user, o, i === 0 && (n === 1 || n === 3))
        const last = i === content.obstacles.length - 1
        await user.click(
          last
            ? screen.getByRole('link', { name: t('obstacle.toSummary') })
            : screen.getByRole('button', { name: t('obstacle.next') }),
        )
      }

      // Ringkasan: tiket didapat tanpa skor minimum (aturan 3).
      expect(
        await screen.findByRole('heading', { level: 1, name: t('summary.title', { stasiun: place.stationName }) }),
      ).toBeInTheDocument()
      expect(screen.getByText(t('ticket.name', { tiket: place.ticketName }))).toBeInTheDocument()
      expect(hasTicket(getStation(stored(storage), n)!)).toBe(true)

      const next = n === 4 ? places.harapan.name : places.stations[n]!.city
      await user.click(screen.getByRole('button', { name: t('summary.depart', { stasiun: next }) }))
      if (n === 1) {
        await readStoryEvent(user, 'gangguan-kereta')
        await screen.findByRole('heading', { level: 1, name: t('map.title') })
      }
    }

    // Poin hanya dari pengiriman pertama: rintangan yang tersandung kehilangan 60 poin tindakan (aturan 1).
    const points = ([1, 2, 3, 4] as const).reduce((sum, n) => sum + stationPoints(getStation(stored(storage), n)!), 0)
    expect(points).toBe(MAX_TOTAL_POINTS - 2 * 60)

    // Stasiun Harapan: pesan penutup bertahap → Cek Akhir → hasil.
    expect(await screen.findByRole('heading', { level: 1, name: places.harapan.displayName })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: t('harapan.next') }))
    await user.click(screen.getByRole('button', { name: t('harapan.next') }))
    await user.click(screen.getByRole('button', { name: t('harapan.startCekAkhir') }))
    for (const item of cekAkhirItems) {
      await screen.findByText(item.case)
      await user.click(radio(item.options.find((o) => o.id === item.answerKey)!.text))
      await user.click(radio(item.reasons.find((r) => r.id === item.reasonKey)!.text))
      await user.click(screen.getByRole('button', { name: t('cekAwal.submit') }))
    }
    expect(await screen.findByRole('heading', { level: 1, name: t('cekAkhir.doneTitle') })).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: t('harapan.seeResults') }))

    expect(await screen.findByRole('heading', { level: 1, name: t('results.title') })).toBeInTheDocument()
    expect(screen.queryByText(/%/)).toBeNull()
    const before = storage.data.get(STORAGE_KEY)
    await user.click(screen.getByRole('radio', { name: t('reflection.stepTalk') }))
    expect(storage.data.get(STORAGE_KEY)).toBe(before)

    await user.click(screen.getByRole('button', { name: t('results.reviewed') }))
    expect(await screen.findByText(t('badge.body'))).toBeInTheDocument()
    expect(stored(storage).badgeEarned).toBe(true)
  })
})
