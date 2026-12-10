// @vitest-environment node
// Kontras palet (WCAG 2.2 AA, 1.4.3): setiap pasangan teks–latar yang dipakai di layar ≥ 4,5:1.
// Nilai warna dibaca langsung dari @theme di src/index.css agar test ikut berubah bila palet berubah.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const css = readFileSync(resolve(process.cwd(), 'src/index.css'), 'utf8')
const color = (name: string): string => {
  const line = css.split('\n').find((l) => l.trim().startsWith(`--color-${name}:`))
  const value = line?.split(':')[1]?.replace(';', '').trim()
  if (!value || !/^#[0-9a-fA-F]{6}$/.test(value)) throw new Error(`Warna --color-${name} tidak ada di index.css`)
  return value
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi! + 0.05) / (lo! + 0.05)
}

// [teks, latar] seperti dipakai komponen.
const TEXT_PAIRS: [string, string][] = [
  ['ink', 'paper'],
  ['ink', 'blush'],
  ['ink', 'sky'],
  ['ink', 'butter'],
  ['ink-soft', 'paper'],
  ['ink-soft', 'sky'],
  ['ink-soft', 'blush'],
  ['paper', 'berry'], // tombol utama
  ['paper', 'berry-dark'], // tombol utama saat hover
  ['berry', 'paper'], // label langkah
  ['berry', 'blush'],
  ['ok', 'sky'], // umpan balik “Tepat”
  ['notyet', 'butter'], // umpan balik “Belum tepat”
  ['notyet', 'paper'], // pesan “pilih jawaban dulu”
  ['paper', 'ink'], // tautan lompat ke isi
]

describe('Kontras palet', () => {
  it.each(TEXT_PAIRS)('teks %s di atas %s ≥ 4,5:1', (fg, bg) => {
    expect(contrast(color(fg), color(bg))).toBeGreaterThanOrEqual(4.5)
  })

  it('cincin fokus ≥ 3:1 terhadap latar (1.4.11)', () => {
    for (const bg of ['paper', 'blush', 'sky', 'butter']) {
      expect(contrast(color('focus'), color(bg))).toBeGreaterThanOrEqual(3)
    }
  })
})
