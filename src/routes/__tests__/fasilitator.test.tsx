import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cekAkhirItems, evaluationItemIds } from '@/content'
import { decodeReport, encodeReport, type ParticipantReport } from '@/game/facilitator'
import { answerCekAkhir, currentStoryEvent, resolveStoryEvent, startCekAkhir, type JourneyState } from '@/game/journey'
import { STORAGE_KEY } from '@/game/persistence'
import { withAllStationsDone } from '@/game/__tests__/journeyFixtures'
import { t } from '@/lib/text'
import { memoryStorage, renderApp } from './renderApp'

const skipAll = (j: JourneyState) => {
  let cur = j
  while (currentStoryEvent(cur)) cur = resolveStoryEvent(cur, 'lewati')
  return cur
}

/** Cek Akhir selesai; kasus pertama (B1.1) keliru. */
const finished = (): JourneyState =>
  cekAkhirItems.reduce(
    (acc, item, i) =>
      answerCekAkhir(acc, item, {
        action: i === 0 ? item.options.find((o) => o.id !== item.answerKey)!.id : item.answerKey,
        reason: item.reasonKey,
      }),
    startCekAkhir(withAllStationsDone(undefined, skipAll), evaluationItemIds.B),
  )

const code = (reread: string[], akhirFisik = 2) =>
  encodeReport({ awalSet: 'A', awal: [2, 2, 2, 2, 2, 2], akhir: [akhirFisik, 2, 2, 2, 2, 2], reread } satisfies ParticipantReport)

afterEach(() => vi.restoreAllMocks())

describe('Kode untuk fasilitator di layar Hasil (Bagian 12, 14B)', () => {
  it('hanya tampil setelah diminta, berisi data agregat, dan tidak mengubah penyimpanan', async () => {
    const user = userEvent.setup()
    const storage = memoryStorage(finished())
    const before = storage.data.get(STORAGE_KEY)
    renderApp('/hasil', storage)
    const section = await screen.findByRole('region', { name: t('facilitator.codeTitle') })
    expect(within(section).queryByLabelText(t('facilitator.codeLabel'))).toBeNull()
    await user.click(within(section).getByRole('button', { name: t('facilitator.codeShow') }))
    const shown = within(section).getByLabelText(t('facilitator.codeLabel')).textContent!
    expect(decodeReport(shown)).toEqual({ awalSet: 'A', awal: [2, 2, 2, 2, 2, 2], akhir: [1, 2, 2, 2, 2, 2], reread: [] })
    expect(storage.data.get(STORAGE_KEY)).toBe(before)
    expect(storage.data.get(STORAGE_KEY)).not.toContain(shown)
  })

  it('kode dapat disalin', async () => {
    const user = userEvent.setup()
    const writeText = vi.fn().mockResolvedValue(undefined)
    renderApp('/hasil', memoryStorage(finished()))
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    await user.click(await screen.findByRole('button', { name: t('facilitator.codeShow') }))
    await user.click(screen.getByRole('button', { name: t('facilitator.codeCopy') }))
    expect(writeText).toHaveBeenCalledWith(expect.stringMatching(/^MARAI1-/))
    expect(await screen.findByText(t('export.copied'))).toBeInTheDocument()
  })
})

describe('Halaman fasilitator', () => {
  it('dapat dibuka dari kaki halaman tanpa perjalanan', async () => {
    const user = userEvent.setup()
    renderApp('/', memoryStorage())
    await user.click(await screen.findByRole('link', { name: t('facilitator.link') }))
    expect(await screen.findByRole('heading', { level: 1, name: t('facilitator.title') })).toBeInTheDocument()
  })

  it('kurang dari lima kode: laporan belum dibuka; baris rusak hanya dihitung', async () => {
    const user = userEvent.setup()
    renderApp('/fasilitator', memoryStorage())
    const box = await screen.findByLabelText(t('facilitator.inputLabel'))
    await user.click(box)
    await user.paste([code([]), code(['S1-R1']), 'nama siswa', code([])].join('\n'))
    await user.click(screen.getByRole('button', { name: t('facilitator.run') }))
    expect(screen.getByText(t('facilitator.tooFew', { jumlah: 3, kurang: 2 }))).toBeInTheDocument()
    expect(screen.getByText(t('facilitator.invalid', { jumlah: 1 }))).toBeInTheDocument()
    expect(screen.queryByText(/nama siswa/, { selector: 'li, p' })).toBeNull()
  })

  it('lima kode atau lebih: jumlah kasus per ranah dan rintangan untuk didiskusikan', async () => {
    const user = userEvent.setup()
    const storage = memoryStorage()
    renderApp('/fasilitator', storage)
    const box = await screen.findByLabelText(t('facilitator.inputLabel'))
    await user.click(box)
    await user.paste([code(['S3-R2'], 1), code(['S3-R2', 'S1-R2']), code([]), code([]), code([])].join('\n'))
    await user.click(screen.getByRole('button', { name: t('facilitator.run') }))
    expect(screen.getByText(t('facilitator.participants', { jumlah: 5 }))).toBeInTheDocument()
    expect(
      screen.getByText(t('facilitator.domainRow', { awal: 10, totalAwal: 10, akhir: 9, totalAkhir: 10 })),
    ).toBeInTheDocument()
    const items = screen.getAllByText(/peserta perlu membacanya ulang/).map((el) => el.closest('li')!.textContent)
    expect(items[0]).toMatch(/^S3-R2.*2 peserta/)
    expect(items[1]).toMatch(/^S1-R2.*1 peserta/)
    expect(screen.queryByText(/%/)).toBeNull()
    expect(storage.data.size).toBe(0)
  })
})
