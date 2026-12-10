import { describe, expect, it } from 'vitest'
import { checkHalteCard, checkLengthRatio, checkSet, checkUiText, keyIsLongest, unknownTokens, wordCount, type CheckableItem } from '../checks'
import { evaluationSetFileSchema, stationFileSchema } from '../schema'
import s1Json from '../stations/s1.json'
import setAJson from '../evaluation/set-a.json'

const reasons = [
  { id: '1', text: 'aaaaaaaaaa' },
  { id: '2', text: 'bbbbbbbbbb' },
  { id: '3', text: 'cccccccccc' },
]
function item(id: string, answerKey: string, texts: string[], reasonKey = '1'): CheckableItem {
  return { id, answerKey, reasonKey, reasons, options: texts.map((text, i) => ({ id: 'ABCD'[i]!, text })) }
}

describe('checks (Lampiran B)', () => {
  it('gagal bila rasio panjang opsi > 1,2', () => {
    expect(checkLengthRatio(item('X', 'A', ['1234567890', '1234567890123']))).toHaveLength(1)
    expect(checkLengthRatio(item('X', 'A', ['1234567890', '123456789012']))).toHaveLength(0)
  })

  it('rasio juga berlaku untuk pilihan alasan', () => {
    const it2 = { ...item('X', 'A', ['aaaa', 'bbbb']), reasons: [{ id: '1', text: 'a' }, { id: '2', text: 'aaaa' }, { id: '3', text: 'aa' }] }
    expect(checkLengthRatio(it2)[0]?.message).toMatch(/alasan/)
  })

  it('mengenali kunci terpanjang, termasuk seri', () => {
    expect(keyIsLongest(item('X', 'B', ['aaa', 'bbbb']).options, 'B')).toBe(true)
    expect(keyIsLongest(item('X', 'A', ['aaaa', 'bbbb']).options, 'A')).toBe(true)
    expect(keyIsLongest(item('X', 'A', ['aaa', 'bbbb']).options, 'A')).toBe(false)
  })

  it('gagal bila kunci terpanjang pada lebih dari sekitar 1/3 soal', () => {
    const items = ['A', 'B', 'C', 'A', 'B', 'C'].map((k, i) =>
      item(`X${i}`, k, ['aaaa', 'bbbb', 'cccc'].map((t, j) => ('ABC'[j] === k && i < 3 ? t + 'x' : t))),
    )
    // 3 dari 6 soal kuncinya terpanjang (ceil(6/3)=2) → gagal. Sisanya seri juga dihitung terpanjang.
    expect(checkSet('Uji', items).some((f) => f.severity === 'error' && /terpanjang/.test(f.message))).toBe(true)
  })

  it('gagal bila posisi kunci menumpuk di satu huruf', () => {
    const items = ['A', 'A', 'A', 'B'].map((k, i) => item(`X${i}`, k, ['aaaaa', 'bbbb', 'cccc'], String((i % 3) + 1)))
    expect(checkSet('Uji', items).some((f) => /menumpuk di "A"/.test(f.message))).toBe(true)
  })

  it('konten saat ini lolos skema dan pemeriksaan set', () => {
    const s1 = stationFileSchema.parse(s1Json)
    const setA = evaluationSetFileSchema.parse(setAJson)
    expect(s1.obstacles.map((o) => o.id)).toEqual(['S1-R1', 'S1-R2', 'S1-R3'])
    expect(setA.items).toHaveLength(12)
    expect(checkSet('Rintangan', s1.obstacles).filter((f) => f.severity === 'error')).toEqual([])
    expect(checkSet('Set A', setA.items).filter((f) => f.severity === 'error')).toEqual([])
  })

  it('skema menolak opsi non-kunci tanpa umpan balik', () => {
    const bad = structuredClone(s1Json)
    delete (bad.obstacles[0]!.options[0] as { feedback?: string }).feedback
    expect(stationFileSchema.safeParse(bad).success).toBe(false)
  })

  it('kartu Halte Jeda harus 40–70 kata', () => {
    const card = (n: number) => ({ title: 'Judul', points: ['a', 'b', 'c'], prompt: Array(n - 4).fill('kata').join(' ') })
    expect(wordCount('satu  dua	tiga')).toBe(3)
    expect(checkHalteCard('X', card(39))).toHaveLength(1)
    expect(checkHalteCard('X', card(40))).toHaveLength(0)
    expect(checkHalteCard('X', card(70))).toHaveLength(0)
    expect(checkHalteCard('X', card(71))).toHaveLength(1)
  })

  it('kartu Halte Jeda Stasiun 1 memenuhi batas kata', () => {
    for (const o of stationFileSchema.parse(s1Json).obstacles) expect(checkHalteCard(o.id, o.halteCard)).toEqual([])
  })

  it('mendeteksi token yang tidak diizinkan', () => {
    expect(unknownTokens('{namaP} bertemu {namaX}', ['namaP', 'namaL'])).toEqual(['namaX'])
  })

  it('teks UI dengan frasa terlarang gagal; “gagal” hanya peringatan', () => {
    expect(checkUiText('k', 'Kamu tidak layak menikah')[0]?.severity).toBe('error')
    expect(checkUiText('k', 'Kamu siap 80% menikah')[0]?.severity).toBe('error')
    expect(checkUiText('k', 'Peringkat kelas')[0]?.severity).toBe('error')
    expect(checkUiText('k', 'Kamu gagal')[0]?.severity).toBe('warning')
    expect(checkUiText('k', 'Layak dibaca ulang: S1-R1')).toEqual([])
  })
})
