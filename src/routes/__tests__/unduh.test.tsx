import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cekAkhirItems, evaluationItemIds } from '@/content'
import { answerCekAkhir, currentStoryEvent, resolveStoryEvent, startCekAkhir, type JourneyState } from '@/game/journey'
import { withAllStationsDone } from '@/game/__tests__/journeyFixtures'
import { LEARNING_SUMMARY_FILENAME, buildLearningSummary } from '@/lib/learningSummary'
import { t } from '@/lib/text'
import { memoryStorage, renderApp } from './renderApp'

const skipAll = (j: JourneyState) => {
  let cur = j
  while (currentStoryEvent(cur)) cur = resolveStoryEvent(cur, 'lewati')
  return cur
}

/** Cek Akhir selesai; kasus pertama (B1.1) keliru. */
function finished(): JourneyState {
  return cekAkhirItems.reduce(
    (acc, item, i) =>
      answerCekAkhir(acc, item, {
        action: i === 0 ? item.options.find((o) => o.id !== item.answerKey)!.id : item.answerKey,
        reason: item.reasonKey,
      }),
    startCekAkhir(withAllStationsDone(undefined, skipAll), evaluationItemIds.B),
  )
}

describe('Ringkasan belajar yang dapat diunduh (Bagian 12)', () => {
  afterEach(() => vi.restoreAllMocks())

  it('memuat hasil per ranah, rintangan terkait, dan kontak bantuan, tanpa refleksi atau persentase', () => {
    const text = buildLearningSummary(finished())
    expect(text).toContain(t('results.total', { awal: 12, totalAwal: 12, akhir: 11, totalAkhir: 12 }))
    expect(text).toContain(t('results.note'))
    expect(text).toContain(t('domain.fisik'))
    expect(text).toContain('S3-R1')
    expect(text).toContain('SAPA 129')
    expect(text).toContain(t('download.privacy'))
    expect(text).not.toMatch(/%|refleksi pribadi:|reflection/i)
    expect(text).not.toMatch(/layak menikah|siap menikah|gagal|peringkat/i)
  })

  it('belum tersedia sebelum Cek Akhir', () => {
    expect(() => buildLearningSummary(withAllStationsDone(undefined, skipAll))).toThrow(/Cek Akhir/)
  })

  it('tombol unduh membuat file teks di perangkat', async () => {
    const user = userEvent.setup()
    const created: Blob[] = []
    const createObjectURL = vi.fn((b: Blob) => {
      created.push(b)
      return 'blob:marai'
    })
    Object.assign(URL, { createObjectURL, revokeObjectURL: vi.fn() })
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      expect(this.download).toBe(LEARNING_SUMMARY_FILENAME)
    })
    renderApp('/hasil', memoryStorage(finished()))
    await user.click(await screen.findByRole('button', { name: t('download.button') }))
    expect(click).toHaveBeenCalledOnce()
    expect(created[0]!.type).toBe('text/plain;charset=utf-8')
    expect(await created[0]!.text()).toBe(buildLearningSummary(finished()))
    expect(screen.getByText(t('download.done'))).toBeInTheDocument()
  })
})
