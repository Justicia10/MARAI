// @vitest-environment node
/**
 * Test ujung-ke-ujung: menjalankan scripts/check-soal.ts sungguhan pada salinan konten.
 * Memastikan skrip keluar dengan kode 1 saat konten melanggar Lampiran B / spesifikasi.
 */
import { spawnSync } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, describe, expect, it } from 'vitest'

const root = fileURLToPath(new URL('../../..', import.meta.url))
const tsxCli = createRequire(import.meta.url).resolve('tsx/cli')
const script = join(root, 'scripts', 'check-soal.ts')
const temps: string[] = []

function contentCopy(): string {
  const dir = mkdtempSync(join(tmpdir(), 'marai-konten-'))
  temps.push(dir)
  cpSync(join(root, 'src', 'content'), dir, { recursive: true, filter: (src) => !src.includes('__tests__') })
  return dir
}

// Bentuk JSON sengaja longgar: test ini memang membuat konten yang tidak valid.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = any

function edit(dir: string, file: string, change: (data: Json) => void) {
  const path = join(dir, file)
  const data = JSON.parse(readFileSync(path, 'utf8'))
  change(data)
  writeFileSync(path, JSON.stringify(data))
}

function run(dir: string) {
  const res = spawnSync(process.execPath, [tsxCli, script, dir], { encoding: 'utf8', cwd: root })
  return { status: res.status, out: `${res.stdout}${res.stderr}` }
}

afterEach(() => {
  for (const d of temps.splice(0)) rmSync(d, { recursive: true, force: true })
})

describe('check:soal ujung-ke-ujung', { timeout: 60_000 }, () => {
  it('lulus (exit 0) pada konten saat ini', () => {
    const { status, out } = run(contentCopy())
    expect(out).toMatch(/check:soal lulus/)
    expect(status).toBe(0)
  })

  it('gagal (exit 1) bila rasio panjang opsi > 1,2', () => {
    const dir = contentCopy()
    edit(dir, 'stations/s1.json', (d) => {
      d.obstacles[0].options[2].text += ' dengan sangat teliti dan hati-hati sekali'
    })
    const { status, out } = run(dir)
    expect(status).toBe(1)
    expect(out).toMatch(/S1-R1\] Rasio panjang opsi tindakan/)
  })

  it('gagal bila butir tidak lolos skema (umpan balik kunci hilang)', () => {
    const dir = contentCopy()
    edit(dir, 'evaluation/set-a.json', (d) => {
      delete d.items[0].options[1].feedback
    })
    const { status, out } = run(dir)
    expect(status).toBe(1)
    expect(out).toMatch(/Skema: items\.0\.options\.1\.feedback/)
  })

  it('gagal bila posisi kunci menumpuk di satu huruf', () => {
    const dir = contentCopy()
    edit(dir, 'evaluation/set-a.json', (d) => {
      // Tukar teks opsi agar kunci pindah ke A, tanpa mengubah rasio panjang.
      for (const item of d.items) {
        const keyIdx = item.options.findIndex((o: { id: string }) => o.id === item.answerKey)
        const [a, k] = [item.options[0], item.options[keyIdx]]
        ;[a.text, k.text] = [k.text, a.text]
        ;[a.feedback, k.feedback] = [k.feedback, a.feedback]
        item.answerKey = 'A'
      }
    })
    const { status, out } = run(dir)
    expect(status).toBe(1)
    expect(out).toMatch(/menumpuk di "A"/)
  })

  it('gagal bila kartu Halte Jeda di luar 40–70 kata', () => {
    const dir = contentCopy()
    edit(dir, 'stations/s1.json', (d) => {
      d.obstacles[1].halteCard.points[0] = 'Pendek.'
    })
    const { status, out } = run(dir)
    expect(status).toBe(1)
    expect(out).toMatch(/Kartu Halte Jeda \d+ kata/)
  })

  it('gagal bila teks UI memuat frasa terlarang', () => {
    const dir = contentCopy()
    edit(dir, 'ui-text.json', (d) => {
      d['summary.note'] = 'Kamu sudah siap 80% untuk menikah.'
    })
    const { status, out } = run(dir)
    expect(status).toBe(1)
    expect(out).toMatch(/frasa terlarang “siap X%”/)
  })

  it('gagal bila butir Cek Awal di config tidak ada di Set A', () => {
    const dir = contentCopy()
    edit(dir, 'evaluation/set-a.json', (d) => {
      d.items = d.items.filter((i: { id: string }) => i.id !== 'A6.1')
    })
    const { status, out } = run(dir)
    expect(status).toBe(1)
    expect(out).toMatch(/cekAwalItems: A6\.1 tidak ada di Set A/)
  })
})
