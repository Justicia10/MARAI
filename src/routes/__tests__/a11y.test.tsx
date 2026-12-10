// Audit aksesibilitas otomatis dengan axe-core (WCAG 2.0–2.2 A/AA) untuk setiap layar.
// Kontras warna tidak dapat dihitung di jsdom (tanpa tata letak); kontras palet diperiksa
// terpisah di palette.test.ts. Uji pembaca layar dan perangkat nyata tetap manual:
// lihat uji/daftar-periksa-uji.md.
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import axe from 'axe-core'
import { describe, expect, it } from 'vitest'
import { cekAkhirItems, contentConfig } from '@/content'
import { answerCekAkhir, currentStoryEvent, departToNext, enterStation, resolveStoryEvent, startCekAkhir, type JourneyState } from '@/game/journey'
import { S1_IDS, answer, newJourney, withAllStationsDone, withCekAwalDone, withStation1Done } from '@/game/__tests__/journeyFixtures'
import { findObstacle, stationContent } from '@/lib/stations'
import { t } from '@/lib/text'
import { memoryStorage, renderApp } from './renderApp'

async function audit() {
  const result = await axe.run(document.body, {
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] },
    rules: {
      'color-contrast': { enabled: false },
      // Satu <main> per halaman sudah dijamin kerangka; aturan ini salah membaca kontainer render test.
      region: { enabled: false },
    },
  })
  return result.violations.map((v) => `${v.id}: ${v.help} → ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)
}

async function openAt(path: string, journey?: JourneyState) {
  const utils = renderApp(path, memoryStorage(journey))
  await screen.findByRole('heading', { level: 1 })
  return utils
}

const r1 = findObstacle('S1-R1')!.obstacle
const inStation1 = () => enterStation(withCekAwalDone(), 1, S1_IDS)
const skipAll = (j: JourneyState) => {
  let cur = j
  while (currentStoryEvent(cur)) cur = resolveStoryEvent(cur, 'lewati')
  return cur
}
const atHarapan = () => withAllStationsDone(undefined, skipAll)
const cekAkhirDone = () =>
  cekAkhirItems.reduce(
    (j, item) => answerCekAkhir(j, item, { action: item.answerKey, reason: '1' }),
    startCekAkhir(atHarapan(), contentConfig.cekAkhirItems),
  )

describe('Kontrol audit', () => {
  it('axe benar-benar mendeteksi pelanggaran (gambar tanpa alt, tombol tanpa nama)', async () => {
    const host = document.createElement('div')
    host.innerHTML = '<img src="x.png"><button></button>'
    document.body.append(host)
    const ids = (await axe.run(host)).violations.map((v) => v.id)
    host.remove()
    expect(ids).toEqual(expect.arrayContaining(['image-alt', 'button-name']))
  })
})

describe('Audit axe-core per layar', () => {
  const screens: [string, string, () => JourneyState | undefined][] = [
    ['Mulai (belum ada perjalanan)', '/', () => undefined],
    ['Mulai (ada perjalanan)', '/', () => inStation1()],
    ['Cek Awal', '/cek-awal', () => newJourney()],
    ['Peta', '/peta', () => withCekAwalDone()],
    ['Pembuka stasiun', '/stasiun/1', () => inStation1()],
    ['Rintangan', '/rintangan/S1-R1', () => inStation1()],
    ['Pemberitahuan topik', '/rintangan/S1-R2', () => answer(inStation1(), r1, ['benar', 'benar'])],
    ['Halte Jeda', '/rintangan/S1-R1', () => answer(inStation1(), r1, ['keliru', 'keliru'])],
    ['Pembahasan', '/rintangan/S1-R1', () => answer(inStation1(), r1, ['benar', 'benar'])],
    ['Ringkasan', '/ringkasan/1', () => withStation1Done()],
    ['Peristiwa cerita', '/peristiwa', () => departToNext(withStation1Done())],
    ['Latihan', '/latihan/1', () => withStation1Done()],
    ['Peta (Stasiun Harapan terbuka)', '/peta', () => atHarapan()],
    ['Stasiun Harapan', '/harapan', () => atHarapan()],
    ['Cek Akhir', '/cek-akhir', () => startCekAkhir(atHarapan(), contentConfig.cekAkhirItems)],
    ['Hasil dan refleksi', '/hasil', () => cekAkhirDone()],
    ['Gempa ringan', '/peristiwa', () => enterStation(skipAll(departToNext(withStation1Done())), 2, ['S2-R1', 'S2-R2', 'S2-R3'])],
    ['Pembahasan dengan kartu materi dan aktivitas (S3-R1)', '/rintangan/S3-R1', () => {
      let j = skipAll(departToNext(withStation1Done()))
      for (const n of [2, 3] as const) {
        j = skipAll(enterStation(j, n, stationContent(n)!.obstacles.map((o) => o.id)))
        if (n === 2) {
          for (const o of stationContent(2)!.obstacles) j = answer(j, o, ['benar', 'benar'])
          j = skipAll(departToNext(j))
        }
      }
      return answer(j, stationContent(3)!.obstacles[0]!, ['benar', 'benar'])
    }],
    ['Pustaka', '/pustaka', () => undefined],
    ['Bantuan', '/bantuan', () => undefined],
    ['Privasi', '/privasi', () => undefined],
    ['Pengaturan', '/pengaturan', () => undefined],
    ['Fasilitator', '/fasilitator', () => undefined],
    ['Halaman tidak ditemukan', '/tidak-ada', () => undefined],
  ]

  for (const [name, path, journey] of screens) {
    it(name, async () => {
      await openAt(path, journey())
      expect(await audit()).toEqual([])
    })
  }

  it('Rintangan setelah jawaban keliru (umpan balik + opsi dinonaktifkan)', async () => {
    const user = userEvent.setup()
    await openAt('/rintangan/S1-R1', inStation1())
    const wrong = r1.options.find((o) => o.id !== r1.answerKey)!
    await user.click(screen.getByRole('radio', { name: new RegExp(wrong.text.slice(0, 30)) }))
    await user.click(screen.getByRole('button', { name: t('obstacle.submit') }))
    await screen.findByRole('status')
    expect(await audit()).toEqual([])
  })

  it('Dialog konfirmasi perjalanan baru', async () => {
    const user = userEvent.setup()
    await openAt('/', inStation1())
    await user.click(screen.getByRole('button', { name: t('start.newJourney') }))
    expect(await audit()).toEqual([])
  })

  it('Latihan berjalan', async () => {
    const user = userEvent.setup()
    await openAt('/latihan/1', withStation1Done())
    await user.click(screen.getByRole('button', { name: t('practice.start') }))
    await screen.findByRole('heading', { level: 1, name: r1.title })
    expect(await audit()).toEqual([])
  })
})
