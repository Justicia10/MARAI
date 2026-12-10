import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { cekAwalItems } from '@/content'
import { enterStation, getStation } from '@/game/journey'
import { STORAGE_KEY, parseStoredJourney } from '@/game/persistence'
import { S1_IDS, answer, newJourney, withCekAwalDone } from '@/game/__tests__/journeyFixtures'

import { findObstacle } from '@/lib/stations'
import { t } from '@/lib/text'
import { memoryStorage, renderApp } from './renderApp'

const r1 = findObstacle('S1-R1')!.obstacle
const inStation1 = () => enterStation(withCekAwalDone(), 1, S1_IDS)
const stored = (s: ReturnType<typeof memoryStorage>) => parseStoredJourney(s.data.get(STORAGE_KEY) ?? null)

function optionText(id: string, list: readonly { id: string; text: string }[]) {
  return list.find((o) => o.id === id)!.text
}
const wrongActions = r1.options.filter((o) => o.id !== r1.answerKey)

describe('Layar rintangan', () => {
  it('kunci, pembahasan, dan umpan balik pilihan lain tidak tampil sebelum jawaban benar', async () => {
    const user = userEvent.setup()
    const storage = memoryStorage(inStation1())
    renderApp('/rintangan/S1-R1', storage)
    await screen.findByRole('heading', { level: 1, name: r1.title })

    const key = r1.options.find((o) => o.id === r1.answerKey)!
    expect(screen.queryByText(r1.explanation)).toBeNull()
    expect(screen.queryByText(key.feedback)).toBeNull()
    expect(screen.queryByText(t('obstacle.discussion'))).toBeNull()

    // Pengiriman keliru: hanya umpan balik pilihan itu yang tampil (spesifikasi butir 4).
    const wrong = wrongActions[0]!
    await user.click(screen.getByRole('radio', { name: new RegExp(escape(wrong.text)) }))
    await user.click(screen.getByRole('button', { name: t('obstacle.submit') }))
    const status = await screen.findByRole('status')
    expect(within(status).getByText(wrong.feedback)).toBeInTheDocument()
    expect(within(status).getByText(t('obstacle.incorrect'))).toBeInTheDocument()
    expect(screen.queryByText(key.feedback)).toBeNull()
    expect(screen.queryByText(r1.explanation)).toBeNull()
    // Opsi yang dicoba dinonaktifkan dan diberi label teks.
    expect(screen.getByRole('radio', { name: new RegExp(escape(wrong.text)) })).toBeDisabled()
    expect(screen.getByText(t('answer.tried'))).toBeInTheDocument()
  })

  it('dua jawaban keliru → Halte Jeda; Lewati kembali ke tahap yang sama tanpa mengubah poin (aturan 4, 5)', async () => {
    const user = userEvent.setup()
    const storage = memoryStorage(inStation1())
    renderApp('/rintangan/S1-R1', storage)
    await screen.findByRole('heading', { level: 1, name: r1.title })

    for (const w of wrongActions.slice(0, 2)) {
      await user.click(screen.getByRole('radio', { name: new RegExp(escape(w.text)) }))
      await user.click(screen.getByRole('button', { name: t('obstacle.submit') }))
    }
    expect(await screen.findByRole('heading', { level: 1, name: t('halte.title') })).toBeInTheDocument()
    expect(screen.getByText(r1.halteCard.title)).toBeInTheDocument()
    const before = getStation(stored(storage)!, 1)!.obstacles['S1-R1']!

    await user.click(screen.getByRole('button', { name: t('halte.skip') }))
    expect(await screen.findByText(t('obstacle.stepAction'))).toBeInTheDocument()
    const after = getStation(stored(storage)!, 1)!.obstacles['S1-R1']!
    expect(after.firstAttempt).toEqual(before.firstAttempt)
    expect(after.consecutiveWrong).toBe(0)
    for (const w of wrongActions.slice(0, 2)) {
      expect(screen.getByRole('radio', { name: new RegExp(escape(w.text)) })).toBeDisabled()
    }
  })

  it('tindakan benar → umpan balik kunci lalu tombol lanjut ke alasan; pembahasan setelah alasan benar', async () => {
    const user = userEvent.setup()
    renderApp('/rintangan/S1-R1', memoryStorage(inStation1()))
    await screen.findByRole('heading', { level: 1, name: r1.title })
    await user.click(screen.getByRole('radio', { name: new RegExp(escape(optionText(r1.answerKey, r1.options))) }))
    await user.click(screen.getByRole('button', { name: t('obstacle.submit') }))
    expect(await screen.findByText(t('obstacle.correct'))).toBeInTheDocument()
    expect(screen.queryByText(r1.explanation)).toBeNull()

    await user.click(screen.getByRole('button', { name: t('obstacle.toReason') }))
    await user.click(screen.getByRole('radio', { name: new RegExp(escape(optionText(r1.reasonKey, r1.reasons))) }))
    await user.click(screen.getByRole('button', { name: t('obstacle.submit') }))
    expect(await screen.findByRole('heading', { name: t('obstacle.discussion') })).toBeInTheDocument()
    expect(screen.getByText(r1.explanation)).toBeInTheDocument()
  })

  it('kasus sensitif didahului pemberitahuan topik dan pilihan versi ringan', async () => {
    const user = userEvent.setup()
    // S1-R1 diselesaikan dulu agar S1-R2 menjadi rintangan aktif.
    const j = answer(inStation1(), r1, ['benar', 'benar'])
    const r2 = findObstacle('S1-R2')!.obstacle
    renderApp('/rintangan/S1-R2', memoryStorage(j))

    expect(await screen.findByRole('heading', { level: 1, name: t('topic.warning.title') })).toBeInTheDocument()
    expect(screen.queryByText(r2.case)).toBeNull()
    await user.click(screen.getByRole('button', { name: t('topic.warning.light') }))
    expect(await screen.findByText(r2.lightVariant!.case)).toBeInTheDocument()
  })
})

describe('Cek Awal', () => {
  it('tidak menampilkan umpan balik atau kunci setelah jawaban dikirim (aturan 9)', async () => {
    const user = userEvent.setup()
    const storage = memoryStorage(newJourney())
    renderApp('/cek-awal', storage)
    const first = cekAwalItems[0]!
    await screen.findByText(first.case)

    await user.click(screen.getByRole('button', { name: t('cekAwal.submit') }))
    expect(screen.getByRole('alert')).toHaveTextContent(t('cekAwal.needBoth'))

    const radios = screen.getAllByRole('radio')
    await user.click(radios[0]!)
    await user.click(radios[first.options.length]!)
    await user.click(screen.getByRole('button', { name: t('cekAwal.submit') }))

    expect(await screen.findByText(cekAwalItems[1]!.case)).toBeInTheDocument()
    expect(screen.queryByRole('status')).toBeNull()
    for (const o of [...first.options, ...first.reasons]) expect(screen.queryByText(o.feedback)).toBeNull()
    expect(Object.keys(stored(storage)!.cekAwal.answers)).toEqual([first.id])
  })
})

describe('Mulai perjalanan baru', () => {
  it('meminta konfirmasi; Batal tidak menghapus kemajuan (aturan 11)', async () => {
    const user = userEvent.setup()
    const storage = memoryStorage(inStation1())
    const saved = storage.data.get(STORAGE_KEY)
    renderApp('/', storage)

    await user.click(await screen.findByRole('button', { name: t('start.newJourney') }))
    expect(screen.getByText(t('newJourney.confirm'))).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: t('newJourney.cancel') }))
    expect(storage.data.get(STORAGE_KEY)).toBe(saved)

    await user.click(screen.getByRole('button', { name: t('start.newJourney') }))
    await user.click(screen.getByRole('button', { name: t('newJourney.yes') }))
    const fresh = stored(storage)!
    expect(fresh.stations).toEqual({})
    expect(Object.keys(fresh.cekAwal.answers)).toHaveLength(0)
  })
})

describe('Bantuan', () => {
  it('dapat dibuka tanpa perjalanan dan tanpa syarat poin', async () => {
    renderApp('/bantuan', memoryStorage())
    expect(await screen.findByRole('heading', { level: 1, name: t('help.title') })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: t('help.call', { nomor: '129' }) })).toHaveAttribute('href', 'tel:129')
  })
})

function escape(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
