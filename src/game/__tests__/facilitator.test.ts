import { describe, expect, it } from 'vitest'
import { domainSchema } from '../../content/schema'
import {
  MIN_GROUP_SIZE,
  REPORT_DOMAINS,
  REPORT_OBSTACLES,
  aggregateReports,
  buildParticipantReport,
  decodeReport,
  encodeReport,
  parseCodes,
  type ParticipantReport,
} from '../facilitator'
import type { EvaluationResult } from '../evaluation'

const result = (correct: number[], perDomain = 2): EvaluationResult => ({
  correct: correct.reduce((a, b) => a + b, 0),
  total: perDomain * 6,
  byDomain: Object.fromEntries(REPORT_DOMAINS.map((d, i) => [d, { correct: correct[i]!, total: perDomain }])),
})

const sample: ParticipantReport = { awalSet: 'A', awal: [2, 2, 1, 2, 0, 2], akhir: [2, 1, 2, 2, 2, 2], reread: ['S1-R2', 'S3-R2'] }

describe('Kode laporan fasilitator (Bagian 12, 14B)', () => {
  it('urutan ranah dan rintangan tetap', () => {
    expect([...REPORT_DOMAINS]).toEqual([...domainSchema.options])
    expect(REPORT_OBSTACLES).toHaveLength(13)
    expect(REPORT_OBSTACLES[12]).toBe('S4-R4')
  })

  it('kode pulang-pergi tanpa kehilangan isi, dan hanya memuat data belajar', () => {
    const code = encodeReport(sample)
    expect(code).toMatch(/^MARAI1-A221202-212222-0100000100000-[0-9A-Z]$/)
    expect(decodeReport(code)).toEqual(sample)
    expect(decodeReport(` ${code.toLowerCase()} `)).toEqual(sample)
  })

  it('salah ketik terdeteksi lewat tanda periksa', () => {
    const code = encodeReport(sample)
    const typo = code.replace('A221202', 'A221212')
    expect(decodeReport(typo)).toBeNull()
    expect(decodeReport('MARAI1-halo')).toBeNull()
    expect(decodeReport('')).toBeNull()
  })

  it('Cek Awal versi lama (bukan 2 kasus per ranah) dikodekan tanpa nilai Cek Awal', () => {
    const r = buildParticipantReport('A', result([1, 1, 0, 1, 1, 1], 1), result([2, 2, 2, 2, 2, 2]), [])!
    expect(r.awal).toBeNull()
    expect(decodeReport(encodeReport(r))).toEqual(r)
  })

  it('peserta dengan Set B di Cek Awal (urutan acak) tetap terbaca', () => {
    const r = buildParticipantReport('B', result([2, 2, 2, 2, 2, 2]), result([1, 1, 1, 1, 1, 1]), ['S4-R4', 'S1-R1'])!
    expect(r.reread).toEqual(['S1-R1', 'S4-R4'])
    expect(decodeReport(encodeReport(r))).toEqual(r)
  })
})

describe('Laporan kelompok', () => {
  it(`belum dibuka sebelum ${MIN_GROUP_SIZE} kode agar tidak ada peserta yang dapat dikenali`, () => {
    expect(aggregateReports([sample, sample])).toEqual({ status: 'kurang', participants: 2, needed: MIN_GROUP_SIZE - 2 })
  })

  it('menjumlahkan kasus per ranah dan mengurutkan rintangan yang perlu didiskusikan', () => {
    const others: ParticipantReport[] = Array.from({ length: 4 }, (_, i) => ({
      awalSet: 'A',
      awal: i === 0 ? null : [2, 2, 2, 2, 2, 2],
      akhir: [2, 2, 2, 2, 2, 2],
      reread: i < 2 ? ['S3-R2'] : [],
    }))
    const g = aggregateReports([sample, ...others])
    expect(g.status).toBe('siap-dibaca')
    if (g.status !== 'siap-dibaca') return
    expect(g.participants).toBe(5)
    expect(g.withoutAwal).toBe(1)
    const fisik = g.domains[0]!
    expect(fisik.awal).toEqual({ correct: 8, total: 8 })
    expect(fisik.akhir).toEqual({ correct: 10, total: 10 })
    expect(g.domains[1]!.akhir).toEqual({ correct: 9, total: 10 })
    expect(g.obstacles).toEqual([
      { id: 'S3-R2', participants: 3 },
      { id: 'S1-R2', participants: 1 },
    ])
  })

  it('tempelan campuran: kode valid dihitung, baris lain hanya dihitung jumlahnya', () => {
    const code = encodeReport(sample)
    const { reports, invalid } = parseCodes(`${code}\nbukan kode\n\n${code}, MARAI1-rusak`)
    expect(reports).toHaveLength(2)
    expect(invalid).toBe(2)
  })
})
