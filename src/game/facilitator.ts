/**
 * Laporan fasilitator agregat dan anonim (Bagian 12 dan 14B), tanpa server.
 *
 * Alur: peserta secara sukarela menampilkan kode ringkasan di layar Hasil dan menyerahkannya
 * ke fasilitator (mis. disalin ke formulir kelas). Fasilitator menempelkan kode-kode itu di
 * halaman Fasilitator; laporan dihitung di perangkat fasilitator dan tidak disimpan.
 *
 * Isi kode dibatasi pada data belajar: set Cek Awal, jumlah kasus tepat per ranah (0–2) di
 * Cek Awal dan Cek Akhir, dan rintangan yang layak dibaca ulang (aturan 10). Tanpa nama, tanpa
 * waktu, tanpa jawaban per kasus, tanpa refleksi. Laporan hanya ditampilkan untuk kelompok
 * minimal MIN_GROUP_SIZE kode agar tidak ada peserta yang dapat dikenali dari hasilnya.
 */
import { STATION_NUMBERS, STATION_OBSTACLE_COUNTS } from './constants'
import type { EvaluationResult, EvaluationSet } from './evaluation'

/** Urutan ranah di dalam kode. Jangan diubah tanpa menaikkan CODE_VERSION. */
export const REPORT_DOMAINS = [
  'fisik-kesehatan-reproduksi',
  'mental-emosional',
  'ekonomi',
  'tanggung-jawab-rumah-tangga',
  'kesetaraan-gender',
  'literasi-digital-keputusan',
] as const

/** S1-R1 … S4-R4, urutan tetap di dalam kode. */
export const REPORT_OBSTACLES: readonly string[] = STATION_NUMBERS.flatMap((n) =>
  Array.from({ length: STATION_OBSTACLE_COUNTS[n] }, (_, i) => `S${n}-R${i + 1}`),
)

export const CODE_PREFIX = 'MARAI1'
/** Laporan baru dibuka setelah sekurang-kurangnya lima kode. */
export const MIN_GROUP_SIZE = 5
const CASES_PER_DOMAIN = 2

export interface ParticipantReport {
  awalSet: EvaluationSet
  /** Kasus tepat per ranah di Cek Awal; null bila Cek Awal versi lama (bukan 2 kasus per ranah). */
  awal: number[] | null
  akhir: number[]
  /** Rintangan perjalanan yang layak dibaca ulang. */
  reread: string[]
}

function perDomain(result: EvaluationResult): number[] | null {
  const counts = REPORT_DOMAINS.map((d) => result.byDomain[d])
  if (counts.some((c) => !c || c.total !== CASES_PER_DOMAIN)) return null
  return counts.map((c) => c!.correct)
}

/** Menyusun isi laporan satu peserta. null bila Cek Akhir tidak memakai 2 kasus per ranah. */
export function buildParticipantReport(
  awalSet: EvaluationSet,
  awal: EvaluationResult,
  akhir: EvaluationResult,
  reread: readonly string[],
): ParticipantReport | null {
  const akhirCounts = perDomain(akhir)
  if (!akhirCounts) return null
  return { awalSet, awal: perDomain(awal), akhir: akhirCounts, reread: REPORT_OBSTACLES.filter((id) => reread.includes(id)) }
}

function checksum(payload: string): string {
  let sum = 0
  for (let i = 0; i < payload.length; i++) sum = (sum + (i + 1) * payload.charCodeAt(i)) % 36
  return sum.toString(36).toUpperCase()
}

/** Kode pendek yang dapat diketik ulang, mis. MARAI1-A222122-212222-0100100000000-K. */
export function encodeReport(report: ParticipantReport): string {
  const awal = report.awal ? report.awal.join('') : 'X'.repeat(REPORT_DOMAINS.length)
  const bits = REPORT_OBSTACLES.map((id) => (report.reread.includes(id) ? '1' : '0')).join('')
  const payload = `${CODE_PREFIX}-${report.awalSet}${awal}-${report.akhir.join('')}-${bits}`
  return `${payload}-${checksum(payload)}`
}

const CODE_PATTERN = new RegExp(`^${CODE_PREFIX}-([AB])([0-2]{6}|X{6})-([0-2]{6})-([01]{${REPORT_OBSTACLES.length}})-([0-9A-Z])$`)

/** Membaca satu kode; null bila formatnya salah atau tanda periksanya tidak cocok (salah ketik). */
export function decodeReport(raw: string): ParticipantReport | null {
  const code = raw.replace(/\s+/g, '').toUpperCase()
  const m = CODE_PATTERN.exec(code)
  if (!m) return null
  const payload = code.slice(0, code.lastIndexOf('-'))
  if (checksum(payload) !== m[5]) return null
  return {
    awalSet: m[1] as EvaluationSet,
    awal: m[2] === 'XXXXXX' ? null : [...m[2]!].map(Number),
    akhir: [...m[3]!].map(Number),
    reread: REPORT_OBSTACLES.filter((_, i) => m[4]![i] === '1'),
  }
}

export interface DomainAggregate {
  domain: (typeof REPORT_DOMAINS)[number]
  /** Jumlah kasus tepat dari seluruh peserta, dan jumlah kasusnya. */
  awal: { correct: number; total: number }
  akhir: { correct: number; total: number }
}

export type GroupReport =
  | { status: 'kurang'; participants: number; needed: number }
  | {
      status: 'siap-dibaca'
      participants: number
      /** Peserta yang Cek Awal-nya versi lama dan tidak ikut dihitung di kolom Cek Awal. */
      withoutAwal: number
      domains: DomainAggregate[]
      /** Rintangan beserta jumlah peserta yang perlu membacanya ulang, terbanyak lebih dulu. */
      obstacles: { id: string; participants: number }[]
    }

/** Laporan kelompok: jumlah kasus per ranah dan rintangan untuk didiskusikan. */
export function aggregateReports(reports: readonly ParticipantReport[]): GroupReport {
  if (reports.length < MIN_GROUP_SIZE) {
    return { status: 'kurang', participants: reports.length, needed: MIN_GROUP_SIZE - reports.length }
  }
  const withAwal = reports.filter((r) => r.awal !== null)
  const domains = REPORT_DOMAINS.map((domain, i) => ({
    domain,
    awal: {
      correct: withAwal.reduce((s, r) => s + r.awal![i]!, 0),
      total: withAwal.length * CASES_PER_DOMAIN,
    },
    akhir: {
      correct: reports.reduce((s, r) => s + r.akhir[i]!, 0),
      total: reports.length * CASES_PER_DOMAIN,
    },
  }))
  const obstacles = REPORT_OBSTACLES.map((id) => ({ id, participants: reports.filter((r) => r.reread.includes(id)).length }))
    .filter((o) => o.participants > 0)
    .sort((a, b) => b.participants - a.participants || REPORT_OBSTACLES.indexOf(a.id) - REPORT_OBSTACLES.indexOf(b.id))
  return { status: 'siap-dibaca', participants: reports.length, withoutAwal: reports.length - withAwal.length, domains, obstacles }
}

/** Memisahkan teks tempelan menjadi kode valid dan jumlah baris yang tidak terbaca. */
export function parseCodes(text: string): { reports: ParticipantReport[]; invalid: number } {
  const lines = text
    .split(/[\n,;]+/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
  const reports: ParticipantReport[] = []
  let invalid = 0
  for (const line of lines) {
    const r = decodeReport(line)
    if (r) reports.push(r)
    else invalid++
  }
  return { reports, invalid }
}
