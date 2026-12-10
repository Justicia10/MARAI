/**
 * Pemeriksa bank soal dan konten MARAI.
 * Aturan: Lampiran B docs/konsep-marai-v1.2.md, diperinci oleh docs/spesifikasi-prototipe-s1.md butir 3, 8, 9, 13–16.
 * Jalankan: npm run check:soal
 * Argumen opsional: folder konten lain (dipakai test ujung-ke-ujung), mis. `tsx scripts/check-soal.ts /tmp/konten`.
 *
 * Gagal (exit 1) bila:
 *  - ada file/butir yang tidak lolos skema zod;
 *  - rasio panjang opsi terpanjang/terpendek > 1,2 (tindakan dan alasan; termasuk varian ringan);
 *  - kunci menjadi opsi terpanjang pada > ceil(n/3) soal dalam satu set;
 *  - satu posisi memegang > 50% kunci dalam satu set (n ≥ 4);
 *  - rintangan pilihan ganda tidak punya tepat satu pengecoh setengah benar;
 *  - kartu Halte Jeda di luar 40–70 kata;
 *  - ID ganda, nomor rujukan tak dikenal, butir Cek Awal tak dikenal, token nama tak dikenal;
 *  - teks UI memuat frasa terlarang.
 * Set: ke-13 rintangan satu set (varian ringan tidak ikut); Set A dan Set B masing-masing satu set.
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { ZodType } from 'zod'
import {
  charactersSchema,
  contentConfigSchema,
  evaluationSetFileSchema,
  helpContactsFileSchema,
  libraryFileSchema,
  placesFileSchema,
  storyEventsFileSchema,
  illustrationsFileSchema,
  referencesFileSchema,
  stationFileSchema,
  uiTextSchema,
  type EvaluationItem,
  type Obstacle,
  type StationFile,
} from '../src/content/schema.ts'
import {
  checkHalteCard,
  checkLengthRatio,
  checkSet,
  checkUiText,
  keyDistribution,
  unknownTokens,
  type Finding,
} from '../src/content/checks.ts'

const root = fileURLToPath(new URL('..', import.meta.url))
const contentDir = process.argv[2] ? resolve(process.argv[2]) : join(root, 'src', 'content')
const findings: Finding[] = []

const CHARACTER_TOKENS = ['namaP', 'namaL'] as const
const UI_PLACEHOLDERS = ['poin', 'maks', 'daftarRintangan', 'nomor', 'total', 'stasiun', 'bintang', 'rintangan', 'alamat', 'jam', 'layanan', 'benar', 'tiket', 'awal', 'akhir', 'totalAwal', 'totalAkhir', 'langkah', 'jumlah', 'selesai', 'kurang'] as const

function jsonFiles(dir: string): string[] {
  if (!existsSync(dir)) return []
  return readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => join(dir, f))
}

function load<T>(file: string, schema: ZodType<T>): T | null {
  const rel = relative(root, file)
  if (!existsSync(file)) {
    findings.push({ severity: 'error', itemId: rel, message: 'File tidak ditemukan' })
    return null
  }
  let raw: unknown
  try {
    raw = JSON.parse(readFileSync(file, 'utf8'))
  } catch (err) {
    findings.push({ severity: 'error', itemId: rel, message: `JSON tidak valid: ${(err as Error).message}` })
    return null
  }
  const parsed = schema.safeParse(raw)
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      findings.push({ severity: 'error', itemId: rel, message: `Skema: ${issue.path.join('.')}: ${issue.message}` })
    }
    return null
  }
  return parsed.data
}

// --- Muat konten -----------------------------------------------------------
const stationFiles: StationFile[] = []
for (const file of jsonFiles(join(contentDir, 'stations'))) {
  const data = load(file, stationFileSchema)
  if (data) stationFiles.push(data)
}
const obstacles: Obstacle[] = stationFiles.flatMap((s) => s.obstacles)

const evaluationSets: { set: 'A' | 'B'; items: EvaluationItem[] }[] = []
for (const file of jsonFiles(join(contentDir, 'evaluation'))) {
  const data = load(file, evaluationSetFileSchema)
  if (data) evaluationSets.push({ set: data.set, items: data.items })
}

const config = load(join(contentDir, 'config.json'), contentConfigSchema)
load(join(contentDir, 'characters.json'), charactersSchema)
const helpContacts = load(join(contentDir, 'help-contacts.json'), helpContactsFileSchema)
const uiText = load(join(contentDir, 'ui-text.json'), uiTextSchema)
const references = load(join(contentDir, 'references.json'), referencesFileSchema)
load(join(contentDir, 'library.json'), libraryFileSchema)
const places = load(join(contentDir, 'places.json'), placesFileSchema)
const storyEventsFile = load(join(contentDir, 'story-events.json'), storyEventsFileSchema)
const illustrationsFile = load(join(contentDir, 'illustrations.json'), illustrationsFileSchema)

const knownRefs = new Set(references?.references.map((r) => r.ref) ?? [])

// --- Pemeriksaan per butir ---------------------------------------------------
const allIds = new Map<string, number>()
for (const item of [...obstacles, ...evaluationSets.flatMap((s) => s.items)]) {
  allIds.set(item.id, (allIds.get(item.id) ?? 0) + 1)
  findings.push(...checkLengthRatio(item))
  if (item.needsExpertReview) findings.push({ severity: 'warning', itemId: item.id, message: 'Ditandai needsExpertReview' })
  if (item.needsSource) findings.push({ severity: 'warning', itemId: item.id, message: 'Belum punya rujukan (needsSource)' })
  if (item.sources.length === 0 && !item.needsSource) {
    findings.push({ severity: 'error', itemId: item.id, message: 'sources kosong; isi rujukan atau tandai needsSource: true' })
  }
  for (const ref of item.sources) {
    if (references && !knownRefs.has(ref)) findings.push({ severity: 'error', itemId: item.id, message: `Nomor rujukan ${ref} tidak ada di references.json` })
  }
}
for (const [id, count] of allIds) {
  if (count > 1) findings.push({ severity: 'error', itemId: id, message: `ID muncul ${count} kali` })
}

for (const o of obstacles) {
  // Pengecoh setengah benar: tepat satu untuk pilihan ganda; benar–salah dikecualikan (spesifikasi butir 8).
  const halfRight = o.options.filter((opt) => opt.halfRight).length
  if (o.format === 'multiple-choice' && halfRight !== 1) {
    findings.push({ severity: 'error', itemId: o.id, message: `Harus ada tepat satu pengecoh setengah benar (ditemukan ${halfRight})` })
  }
  if (o.options.some((opt) => opt.halfRight && opt.id === o.answerKey)) {
    findings.push({ severity: 'error', itemId: o.id, message: 'Kunci tidak boleh ditandai setengah benar' })
  }
  // Varian ringan hanya dicek rasio panjangnya (spesifikasi butir 9).
  if (o.lightVariant) {
    findings.push(...checkLengthRatio({ ...o.lightVariant, id: `${o.id} (varian ringan)` }))
  }
  findings.push(...checkHalteCard(o.id, o.halteCard))
}

// Token nama karakter di teks stasiun.
for (const s of stationFiles) {
  const texts = [...s.dialogue.map((d) => d.text), s.learningGoal, s.setting, ...s.openingMaterial]
  for (const text of texts) {
    for (const t of unknownTokens(text, CHARACTER_TOKENS)) {
      findings.push({ severity: 'error', itemId: `Stasiun ${s.station}`, message: `Token tidak dikenal {${t}}` })
    }
  }
}

// Butir Cek Awal/Cek Akhir yang dipilih harus ada di Set A/Set B.
if (config) {
  const setA = evaluationSets.find((s) => s.set === 'A')
  for (const id of config.cekAwalItems) {
    if (!setA?.items.some((i) => i.id === id)) {
      findings.push({ severity: 'error', itemId: 'config.json', message: `cekAwalItems: ${id} tidak ada di Set A` })
    }
  }
  const setB = evaluationSets.find((s) => s.set === 'B')
  for (const id of config.cekAkhirItems) {
    if (!setB?.items.some((i) => i.id === id)) {
      findings.push({ severity: 'error', itemId: 'config.json', message: `cekAkhirItems: ${id} tidak ada di Set B` })
    }
  }
}

// Teks UI: frasa terlarang dan placeholder.
for (const [key, text] of Object.entries(uiText ?? {})) {
  findings.push(...checkUiText(key, text))
  for (const t of unknownTokens(text, [...UI_PLACEHOLDERS, ...CHARACTER_TOKENS])) {
    findings.push({ severity: 'error', itemId: `ui-text:${key}`, message: `Placeholder tidak dikenal {${t}}` })
  }
}

// Peristiwa cerita: frasa terlarang, token nama, dan status draf.
for (const e of storyEventsFile?.events ?? []) {
  for (const text of [e.title, ...e.panels, e.message]) {
    findings.push(...checkUiText(`story:${e.id}`, text))
    for (const t of unknownTokens(text, CHARACTER_TOKENS)) {
      findings.push({ severity: 'error', itemId: `story:${e.id}`, message: `Token tidak dikenal {${t}}` })
    }
  }
  if (e.draft) findings.push({ severity: 'warning', itemId: `story:${e.id}`, message: 'Teks adegan masih draf; perlu ditinjau' })
}

// Ilustrasi: file harus ada; alt tidak boleh memuat frasa terlarang; gambar sementara diberi peringatan.
const assetDir = process.argv[3] ? resolve(process.argv[3]) : join(root, 'src', 'assets', 'ilustrasi')
const placeholders = (illustrationsFile?.slots ?? []).filter((s) => s.placeholder).length
for (const slot of illustrationsFile?.slots ?? []) {
  if (!existsSync(join(assetDir, slot.file))) {
    findings.push({ severity: 'error', itemId: `ilustrasi:${slot.id}`, message: `File ${slot.file} tidak ada di src/assets/ilustrasi` })
  }
  findings.push(...checkUiText(`ilustrasi:${slot.id}`, slot.alt))
}
const slotIds = new Set((illustrationsFile?.slots ?? []).map((s) => s.id))
const referenced = [
  ...(places?.stations ?? []).flatMap((p) => Object.values(p.images ?? {})),
  ...(storyEventsFile?.events ?? []).flatMap((e) => e.images ?? []),
]
for (const id of referenced) {
  if (illustrationsFile && !slotIds.has(id)) findings.push({ severity: 'error', itemId: `ilustrasi:${id}`, message: 'Slot dirujuk tetapi tidak ada di illustrations.json' })
}
if (placeholders > 0) {
  findings.push({ severity: 'warning', itemId: 'ilustrasi', message: `${placeholders} ilustrasi masih gambar sementara; ganti dengan aset ilustrator` })
}

// Kontak bantuan yang belum diverifikasi.
for (const c of helpContacts?.contacts ?? []) {
  if (c.needsVerification) findings.push({ severity: 'warning', itemId: c.name, message: 'Kontak bantuan perlu diverifikasi sebelum rilis' })
}

// Nomor rujukan di places.json.
for (const p of places?.stations ?? []) {
  for (const ref of [...p.buildingSources, ...(p.routeNoteSources ?? [])]) {
    if (references && !knownRefs.has(ref)) findings.push({ severity: 'error', itemId: `places:${p.city}`, message: `Nomor rujukan ${ref} tidak ada di references.json` })
  }
}

// --- Pemeriksaan per set -----------------------------------------------------
findings.push(...checkSet('Rintangan', obstacles))
for (const s of evaluationSets) findings.push(...checkSet(`Set ${s.set}`, s.items))

// --- Laporan -----------------------------------------------------------------
const errors = findings.filter((f) => f.severity === 'error')
const warnings = findings.filter((f) => f.severity === 'warning')

console.log(`Rintangan: ${obstacles.length} butir · kunci tindakan ${JSON.stringify(keyDistribution(obstacles, 'action'))} · kunci alasan ${JSON.stringify(keyDistribution(obstacles, 'reason'))}`)
for (const s of evaluationSets) {
  console.log(`Set ${s.set}: ${s.items.length} butir · kunci tindakan ${JSON.stringify(keyDistribution(s.items, 'action'))} · kunci alasan ${JSON.stringify(keyDistribution(s.items, 'reason'))}`)
}
for (const w of warnings) console.log(`  PERINGATAN [${w.itemId}] ${w.message}`)
for (const e of errors) console.log(`  GAGAL      [${e.itemId}] ${e.message}`)

if (errors.length > 0) {
  console.log(`\ncheck:soal gagal: ${errors.length} kesalahan, ${warnings.length} peringatan.`)
  process.exit(1)
}
console.log(`\ncheck:soal lulus (${warnings.length} peringatan).`)
