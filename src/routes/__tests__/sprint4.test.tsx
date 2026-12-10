import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { illustrations, places } from '@/content'
import { illustrationSlotSchema } from '@/content/schema'
import { enterStation } from '@/game/journey'
import { S1_IDS, withCekAwalDone } from '@/game/__tests__/journeyFixtures'
import { t } from '@/lib/text'
import { memoryStorage, renderApp } from './renderApp'

const slot = (id: string) => illustrations.find((s) => s.id === id)!

describe('Ilustrasi', () => {
  it('skema menolak gambar informatif tanpa alt dan gambar dekoratif dengan alt', () => {
    const base = { id: 'x', file: 'x.svg', placeholder: false }
    expect(illustrationSlotSchema.safeParse({ ...base, alt: '', decorative: false }).success).toBe(false)
    expect(illustrationSlotSchema.safeParse({ ...base, alt: 'Isi', decorative: true }).success).toBe(false)
    expect(illustrationSlotSchema.safeParse({ ...base, alt: 'Isi', decorative: false }).success).toBe(true)
  })

  it('layar Mulai menampilkan ilustrasi dengan alt dari konten', async () => {
    renderApp('/', memoryStorage())
    expect(await screen.findByRole('img', { name: slot('a2-mulai').alt })).toBeInTheDocument()
  })

  it('pembuka Stasiun 1 menampilkan ilustrasi peron Garut', async () => {
    renderApp('/stasiun/1', memoryStorage(enterStation(withCekAwalDone(), 1, S1_IDS)))
    const large = places.stations[0]!.images!.large!
    expect(await screen.findByRole('img', { name: slot(large).alt })).toBeInTheDocument()
  })

  it('peta: stasiun terkunci memakai gambar terkunci, gambar dekoratif dilewati pembaca layar', async () => {
    renderApp('/peta', memoryStorage(withCekAwalDone()))
    await screen.findByRole('heading', { level: 1, name: t('map.title') })
    expect(screen.getAllByRole('img', { name: slot('a8-terkunci').alt }).length).toBe(3)
    for (const img of document.querySelectorAll('img')) {
      expect(img.hasAttribute('alt')).toBe(true)
    }
    // Kereta di START dekoratif: alt kosong, tidak muncul sebagai gambar bernama.
    expect(document.querySelectorAll('img[alt=""]').length).toBeGreaterThan(0)
  })
})
