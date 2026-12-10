import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { cekAkhirItems, evaluationItemIds, evaluationItemsFor, places, storyEvents } from '@/content'
import {
  answerCekAkhir,
  currentStoryEvent,
  departToNext,
  enterStation,
  resolveStoryEvent,
  startCekAkhir,
  type JourneyState,
} from '@/game/journey'
import { STORAGE_KEY, parseStoredJourney } from '@/game/persistence'
import { S1_IDS, answer, withAllStationsDone, withCekAwalDone, withStation1Done } from '@/game/__tests__/journeyFixtures'
import { stationContent } from '@/lib/stations'
import { t } from '@/lib/text'
import { memoryStorage, renderApp } from './renderApp'

const stored = (s: ReturnType<typeof memoryStorage>) => parseStoredJourney(s.data.get(STORAGE_KEY) ?? null)!
const skipAll = (j: JourneyState) => {
  let cur = j
  while (currentStoryEvent(cur)) cur = resolveStoryEvent(cur, 'lewati')
  return cur
}
const gempa = storyEvents.find((e) => e.id === 'gempa-ringan')!

describe('Stasiun 2–4 dapat dimainkan', () => {
  it('masuk Stasiun Bandung memunculkan adegan gempa ringan, lalu pembuka stasiun', async () => {
    const user = userEvent.setup()
    const storage = memoryStorage(skipAll(departToNext(withStation1Done())))
    renderApp('/peta', storage)
    await user.click(await screen.findByRole('button', { name: t('map.enter', { stasiun: 'Stasiun Bandung' }) }))
    expect(await screen.findByRole('heading', { level: 1, name: gempa.title })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: t('story.skip') }))
    expect(stored(storage).storyEventsSeen).toContain('gempa-ringan')
    expect(await screen.findByRole('heading', { name: t('station.material') })).toBeInTheDocument()
  })

  it('ringkasan Stasiun 4 memakai nama tiketnya dan berangkat ke Stasiun Harapan', async () => {
    const user = userEvent.setup()
    // Semua stasiun selesai, tetapi kereta belum berangkat dari Sukabumi.
    let j = withAllStationsDone(undefined, skipAll)
    j = { ...j, position: 4 }
    const storage = memoryStorage(j)
    renderApp('/ringkasan/4', storage)
    expect(await screen.findByRole('heading', { level: 1, name: t('summary.title', { stasiun: 'Stasiun Sukabumi' }) })).toBeInTheDocument()
    expect(screen.getByText(t('ticket.name', { tiket: 'Bijak Digital' }))).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: t('summary.depart', { stasiun: places.harapan.name }) }))
    expect(await screen.findByRole('heading', { level: 1, name: places.harapan.displayName })).toBeInTheDocument()
    expect(stored(storage).position).toBe('harapan')
  })

  it('S3-R2 menampilkan pemberitahuan topik dan pilihan versi ringan sebelum kasus', async () => {
    const j = inStation3AfterR1()
    const s3r2 = stationContent(3)!.obstacles[1]!
    renderApp('/rintangan/S3-R2', memoryStorage(j))
    expect(await screen.findByText(s3r2.topicWarning!)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: t('topic.warning.light') })).toBeInTheDocument()
    expect(screen.queryByText(s3r2.case)).toBeNull()
  })
})

/** Stasiun 1–2 selesai, Stasiun 3 dimasuki, S3-R1 selesai. */
function inStation3AfterR1(): JourneyState {
  let j = skipAll(departToNext(withStation1Done()))
  j = skipAll(enterStation(j, 2, stationContent(2)!.obstacles.map((o) => o.id)))
  for (const o of stationContent(2)!.obstacles) j = answer(j, o, ['benar', 'benar'])
  j = skipAll(enterStation(skipAll(departToNext(j)), 3, stationContent(3)!.obstacles.map((o) => o.id)))
  return answer(j, stationContent(3)!.obstacles[0]!, ['benar', 'benar'])
}

describe('Aktivitas pendukung dan kartu materi (Bagian 7)', () => {
  it('S2-R2: susun urutan dengan tombol, tanpa mengubah penyimpanan', async () => {
    const user = userEvent.setup()
    let j = skipAll(departToNext(withStation1Done()))
    j = skipAll(enterStation(j, 2, stationContent(2)!.obstacles.map((o) => o.id)))
    for (const o of stationContent(2)!.obstacles.slice(0, 2)) j = answer(j, o, ['benar', 'benar'])
    const storage = memoryStorage(j)
    renderApp('/rintangan/S2-R2', storage)
    const raw = stationContent(2)!.obstacles[1]!.activity!
    const activity = Array.isArray(raw) ? raw[0]! : raw
    if (activity.type !== 'sequence') throw new Error('S2-R2 harus aktivitas urutan')
    await screen.findByRole('heading', { name: t('activity.title') })
    const before = storage.data.get(STORAGE_KEY)
    // Urutan keliru dulu.
    for (const id of ['jeda', 'kenali', 'dialog']) {
      await user.click(screen.getByRole('button', { name: t('activity.add', { langkah: activity.steps.find((s) => s.id === id)!.text }) }))
    }
    await user.click(screen.getByRole('button', { name: t('activity.check') }))
    expect(screen.getByText(activity.retryFeedback)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: t('activity.reset') }))
    for (const step of activity.steps) {
      await user.click(screen.getByRole('button', { name: t('activity.add', { langkah: step.text }) }))
    }
    await user.click(screen.getByRole('button', { name: t('activity.check') }))
    expect(screen.getByText(activity.correctFeedback)).toBeInTheDocument()
    expect(storage.data.get(STORAGE_KEY)).toBe(before)
  })

  it('S3-R1: empat kartu materi wajib di pembahasan dan tautan ke Pustaka', async () => {
    renderApp('/rintangan/S3-R1', memoryStorage(inStation3AfterR1()))
    const cards = stationContent(3)!.obstacles[0]!.materialCards!
    await screen.findByRole('heading', { name: t('obstacle.materialCards') })
    for (const c of cards.filter((c) => c.placement === 'wajib')) expect(screen.getByText(c.title)).toBeInTheDocument()
    for (const c of cards.filter((c) => c.placement === 'pustaka')) expect(screen.queryByText(c.title)).toBeNull()
    expect(screen.getByRole('link', { name: t('obstacle.moreInLibrary') })).toBeInTheDocument()
  })

  it('Pustaka memuat kartu materi tambahan', async () => {
    renderApp('/pustaka', memoryStorage())
    expect(await screen.findByText('Tuberkulosis')).toBeInTheDocument()
  })
})

describe('Stasiun Harapan (aturan 8 dan 9; Bagian 10–11)', () => {
  it('terkunci di peta sebelum empat tiket', async () => {
    renderApp('/peta', memoryStorage(withStation1Done()))
    expect(await screen.findByText(t('map.harapanLocked'))).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: t('map.harapanEnter') })).toBeNull()
  })

  it('/harapan mengalihkan ke peta bila masih terkunci', async () => {
    renderApp('/harapan', memoryStorage(withStation1Done()))
    expect(await screen.findByRole('heading', { level: 1, name: t('map.title') })).toBeInTheDocument()
  })

  it('pesan penutup bertahap → Cek Akhir → hasil, pembahasan, refleksi, dan lencana', async () => {
    const user = userEvent.setup()
    const storage = memoryStorage(withAllStationsDone(undefined, skipAll))
    renderApp('/harapan', storage)

    expect(await screen.findByText(t('harapan.closing1'))).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: t('harapan.next') }))
    expect(screen.getByText(t('harapan.closing2'))).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: t('harapan.next') }))
    expect(screen.getByText(t('harapan.closing3'))).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: t('harapan.startCekAkhir') }))

    // Cek Akhir: tanpa umpan balik per kasus. Jawab semuanya dengan kunci kecuali kasus pertama.
    for (const [i, item] of cekAkhirItems.entries()) {
      await screen.findByText(t('cekAwal.progress', { nomor: i + 1, total: cekAkhirItems.length }))
      const action = i === 0 ? item.options.find((o) => o.id !== item.answerKey)! : item.options.find((o) => o.id === item.answerKey)!
      const reason = item.reasons.find((r) => r.id === item.reasonKey)!
      await user.click(screen.getByRole('radio', { name: new RegExp(escape(action.text)) }))
      await user.click(screen.getByRole('radio', { name: new RegExp(escape(reason.text)) }))
      expect(screen.queryByText(action.feedback)).toBeNull()
      await user.click(screen.getByRole('button', { name: t('cekAwal.submit') }))
    }
    expect(await screen.findByRole('heading', { level: 1, name: t('cekAkhir.doneTitle') })).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: t('harapan.seeResults') }))

    expect(await screen.findByRole('heading', { level: 1, name: t('results.title') })).toBeInTheDocument()
    expect(
      screen.getByText(t('results.total', { awal: 12, totalAwal: 12, akhir: cekAkhirItems.length - 1, totalAkhir: cekAkhirItems.length })),
    ).toBeInTheDocument()
    expect(screen.getByText(t('results.note'))).toBeInTheDocument()
    // Satu ranah (B1.1 keliru) ditandai untuk dipelajari kembali, dengan tautan rintangan terkait.
    expect(screen.getAllByText(t('results.learnAgain'))).toHaveLength(1)
    expect(screen.getAllByText(t('results.allCorrect'))).toHaveLength(5)
    expect(screen.getByRole('link', { name: /S3-R1/ })).toBeInTheDocument()
    expect(screen.queryByText(/%/)).toBeNull()

    // Refleksi hanya di memori: memilih jawaban tidak menulis ke penyimpanan.
    const before = storage.data.get(STORAGE_KEY)
    const q1 = screen.getByRole('group', { name: t('reflection.q1') })
    await user.click(within(q1).getByRole('radio', { name: t('reflection.learn') }))
    await user.click(screen.getByRole('radio', { name: t('reflection.stepTalk') }))
    expect(storage.data.get(STORAGE_KEY)).toBe(before)
    expect(before).not.toMatch(/reflection|refleksi/)

    await user.click(screen.getByRole('button', { name: t('results.reviewed') }))
    expect(await screen.findByText(t('badge.body'))).toBeInTheDocument()
    expect(stored(storage).badgeEarned).toBe(true)
  })
})

describe('Indikator perjalanan dan kenangan tiket (Bagian 9, 10, 13)', () => {
  it('layar Mulai menyebut bahwa MARAI bukan alat diagnosis dan kasusnya fiktif', async () => {
    renderApp('/', memoryStorage())
    expect(await screen.findByText(t('start.disclaimer'))).toBeInTheDocument()
  })

  it('peta menampilkan tiket terkumpul dan rintangan selesai per stasiun', async () => {
    const r1 = stationContent(1)!.obstacles[0]!
    const j = answer(enterStation(withCekAwalDone(), 1, S1_IDS), r1, ['benar', 'benar'])
    renderApp('/peta', memoryStorage(j))
    expect(await screen.findByText(t('map.tickets', { jumlah: 0, total: 4 }))).toBeInTheDocument()
    expect(screen.getByText(t('map.obstacles', { selesai: 1, total: 3 }))).toBeInTheDocument()
  })

  it('Stasiun Harapan menampilkan empat tiket sebagai kenangan perjalanan', async () => {
    renderApp('/harapan', memoryStorage(withAllStationsDone(undefined, skipAll)))
    const section = await screen.findByRole('region', { name: t('harapan.ticketsTitle') })
    expect(within(section).getAllByRole('listitem')).toHaveLength(4)
    for (const name of places.stations.map((s) => s.ticketName)) {
      expect(within(section).getByText(t('ticket.name', { tiket: name }))).toBeInTheDocument()
    }
  })
})

describe('Simpanan lama dengan Cek Awal 6 kasus', () => {
  it('hasil memakai daftar kasus tersimpan dan menjelaskan perbedaan jumlah', async () => {
    const shortIds = ['A1.1', 'A2.1', 'A3.1', 'A4.1', 'A5.1', 'A6.1']
    const awalItems = evaluationItemsFor({ set: 'A', itemIds: shortIds })
    let j = withAllStationsDone(undefined, skipAll)
    j = {
      ...j,
      cekAwal: {
        phase: 'cek-awal',
        set: 'A',
        itemIds: shortIds,
        answers: Object.fromEntries(awalItems.map((i) => [i.id, { action: i.answerKey, reason: i.reasonKey }])),
      },
    }
    j = cekAkhirItems.reduce(
      (acc, item) => answerCekAkhir(acc, item, { action: item.answerKey, reason: item.reasonKey }),
      startCekAkhir(j, evaluationItemIds.B),
    )
    renderApp('/hasil', memoryStorage(j))
    expect(await screen.findByText(t('results.total', { awal: 6, totalAwal: 6, akhir: 12, totalAkhir: 12 }))).toBeInTheDocument()
    expect(screen.getByText(t('results.shortCekAwal', { totalAwal: 6 }))).toBeInTheDocument()
  })
})

function escape(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

describe('Privasi', () => {
  it('dapat dibuka dari tautan di setiap layar', async () => {
    const user = userEvent.setup()
    renderApp('/peta', memoryStorage(withStation1Done()))
    await user.click(await screen.findByRole('link', { name: t('privacy.link') }))
    expect(await screen.findByRole('heading', { level: 1, name: t('privacy.title') })).toBeInTheDocument()
  })
})

describe('Diskusi bergiliran di satu perangkat (Bagian 12)', () => {
  it('tiga langkah bergantian, tanpa isian teks dan tanpa mengubah penyimpanan', async () => {
    const user = userEvent.setup()
    const r1 = stationContent(1)!.obstacles[0]!
    const storage = memoryStorage(answer(enterStation(withCekAwalDone(), 1, S1_IDS), r1, ['benar', 'benar']))
    renderApp('/rintangan/S1-R1', storage)
    await screen.findByRole('heading', { name: t('turns.title') })
    const before = storage.data.get(STORAGE_KEY)
    await user.click(screen.getByRole('button', { name: t('turns.start') }))
    expect(screen.getByText(t('turns.step1'))).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: t('turns.next') }))
    expect(screen.getByText(t('turns.step2'))).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: t('turns.next') }))
    expect(screen.getByText(t('turns.step3'))).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: t('turns.finish') }))
    expect(screen.getByText(t('turns.done'))).toBeInTheDocument()
    expect(screen.queryByRole('textbox')).toBeNull()
    expect(storage.data.get(STORAGE_KEY)).toBe(before)
  })
})

describe('Aktivitas pendukung tambahan (F1)', () => {
  it('S1-R1: kartu jurnal dibuka satu per satu tanpa isian dan tanpa mengubah penyimpanan', async () => {
    const user = userEvent.setup()
    const r1 = stationContent(1)!.obstacles[0]!
    const j = answer(enterStation(withCekAwalDone(), 1, S1_IDS), r1, ['benar', 'benar'])
    const storage = memoryStorage(j)
    renderApp('/rintangan/S1-R1', storage)
    const activity = r1.activity as Extract<NonNullable<typeof r1.activity>, { type: 'journal' }>
    await screen.findByRole('heading', { name: t('activity.title') })
    const before = storage.data.get(STORAGE_KEY)
    for (const card of activity.cards) {
      expect(screen.queryByText(card.question)).toBeNull()
      await user.click(screen.getByRole('button', { name: card.title }))
      expect(screen.getByText(card.question)).toBeInTheDocument()
    }
    expect(screen.getByText(t('activity.journalOpened', { jumlah: 3, total: 3 }))).toBeInTheDocument()
    expect(screen.queryByRole('textbox')).toBeNull()
    expect(storage.data.get(STORAGE_KEY)).toBe(before)
  })

  it('S3-R2: dialog dua giliran, lalu kesepakatan yang memberi ruang pada keduanya', async () => {
    const user = userEvent.setup()
    const r2 = stationContent(3)!.obstacles[1]!
    renderApp('/rintangan/S3-R2', memoryStorage(answer(inStation3AfterR1(), r2, ['benar', 'benar'])))
    const activity = r2.activity as Extract<NonNullable<typeof r2.activity>, { type: 'choice' }>
    await screen.findByRole('heading', { name: t('activity.title') })
    expect(screen.getByText(activity.note!)).toBeInTheDocument()
    const key = activity.options.find((o) => o.id === activity.key)!
    await user.click(screen.getByRole('radio', { name: key.text }))
    expect(screen.getByText(key.feedback)).toBeInTheDocument()
  })
})
