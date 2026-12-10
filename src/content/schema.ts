/**
 * Skema zod untuk seluruh file konten MARAI.
 * Sumber: docs/konsep-marai-v1.2.md (Bagian 7, 11, 14B, 15, Lampiran B) dan
 * docs/spesifikasi-prototipe-s1.md (berlaku di atas dokumen konsep untuk prototipe).
 *
 * Impor di file ini memakai path relatif agar bisa dipakai juga oleh
 * scripts/check-soal.ts (dijalankan dengan tsx, di luar Vite).
 */
import { z } from 'zod'

/** ID rintangan: S1-R1 … S4-R4. */
export const obstacleIdSchema = z.string().regex(/^S[1-4]-R[1-4]$/, 'ID rintangan harus berformat S<n>-R<n>')
/** ID butir evaluasi: A1.1 … A6.2 (Set A) dan B1.1 … B6.2 (Set B). */
export const evaluationIdSchema = z.string().regex(/^[AB][1-6]\.[12]$/, 'ID evaluasi harus berformat A1.1 … B6.2')
const isoDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Tanggal harus berformat YYYY-MM-DD')
const nonEmpty = z.string().trim().min(1)

/** Opsi tindakan, huruf A–D. Setiap opsi, termasuk kunci, punya umpan balik (spesifikasi butir 5). */
export const optionSchema = z.object({
  id: z.enum(['A', 'B', 'C', 'D']),
  text: nonEmpty,
  feedback: nonEmpty,
  /** Pengecoh yang setengah benar (Lampiran B butir 4). */
  halfRight: z.boolean().optional(),
})

/** Pilihan alasan, nomor 1–3. Setiap alasan punya umpan balik (spesifikasi butir 5). */
export const reasonSchema = z.object({
  id: z.enum(['1', '2', '3']),
  text: nonEmpty,
  feedback: nonEmpty,
})

/** Nomor rujukan dari Bagian 15 dokumen konsep (lihat references.json). */
export const sourceRefSchema = z.number().int().positive()

/** Enam ranah evaluasi (Bagian 11). */
export const domainSchema = z.enum([
  'fisik-kesehatan-reproduksi',
  'mental-emosional',
  'ekonomi',
  'tanggung-jawab-rumah-tangga',
  'kesetaraan-gender',
  'literasi-digital-keputusan',
])
export type Domain = z.infer<typeof domainSchema>

/** Bagian soal yang dimainkan: kasus, opsi, kunci, dan pembahasan. */
const playableShape = {
  case: nonEmpty,
  /** Pertanyaan atau pernyataan yang dinilai (untuk format benar–salah). */
  question: nonEmpty,
  options: z.array(optionSchema).min(2).max(4),
  answerKey: z.enum(['A', 'B', 'C', 'D']),
  reasons: z.array(reasonSchema).length(3),
  reasonKey: z.enum(['1', '2', '3']),
  /** Pembahasan kunci (“Kunci: …” di dokumen), ditampilkan di pembahasan lengkap. */
  explanation: nonEmpty,
}

const metaShape = {
  version: z.number().int().positive(),
  sources: z.array(sourceRefSchema),
  /** Belum ada rujukan yang sesuai; boleh tampil di prototipe, pemeriksa memberi peringatan. */
  needsSource: z.boolean().optional(),
  /** null = belum ditelaah ahli (Bagian 11D). */
  reviewedAt: isoDateSchema.nullable(),
  /** Ditandai bila ditemukan dugaan kekeliruan isi medis/psikologis/hukum/agama. */
  needsExpertReview: z.boolean().optional(),
}

type ItemForRefine = {
  options: { id: string }[]
  answerKey: string
  reasons: { id: string }[]
  reasonKey: string
}

/** Pemeriksaan lintas-field: urutan huruf/nomor dan kunci ada di pilihan. */
function refinePlayable(item: ItemForRefine, ctx: z.RefinementCtx, base: (string | number)[] = []) {
  const letters = ['A', 'B', 'C', 'D']
  item.options.forEach((opt, i) => {
    if (opt.id !== letters[i]) {
      ctx.addIssue({ code: 'custom', path: [...base, 'options', i, 'id'], message: `Opsi ke-${i + 1} harus ber-ID ${letters[i]}` })
    }
  })
  if (!item.options.some((o) => o.id === item.answerKey)) {
    ctx.addIssue({ code: 'custom', path: [...base, 'answerKey'], message: `Kunci ${item.answerKey} tidak ada di opsi` })
  }
  item.reasons.forEach((r, i) => {
    if (r.id !== String(i + 1)) {
      ctx.addIssue({ code: 'custom', path: [...base, 'reasons', i, 'id'], message: `Alasan ke-${i + 1} harus ber-ID ${i + 1}` })
    }
  })
  if (!item.reasons.some((r) => r.id === item.reasonKey)) {
    ctx.addIssue({ code: 'custom', path: [...base, 'reasonKey'], message: `Kunci alasan ${item.reasonKey} tidak ada` })
  }
}

/** Kartu materi Halte Jeda: judul, tiga poin, satu ajakan (spesifikasi butir 3). */
export const halteCardSchema = z.object({
  title: nonEmpty,
  points: z.array(nonEmpty).length(3),
  prompt: nonEmpty,
})
export type HalteCard = z.infer<typeof halteCardSchema>

/**
 * Varian kasus ringan untuk topik sensitif (spesifikasi butir 2).
 * ID tetap sama dengan rintangan induk. Nilai, kartu Halte Jeda, dan rujukan dipakai bersama.
 */
export const lightVariantSchema = z.object({
  variant: z.literal('ringan'),
  title: nonEmpty,
  ...playableShape,
  /** Solusi khusus varian ringan; bila kosong, solusi rintangan induk dipakai. */
  solution: nonEmpty.optional(),
})
export type LightVariant = z.infer<typeof lightVariantSchema>

/**
 * Kartu materi (Bagian 7, Stasiun 3). 'wajib' tampil di pembahasan rintangan;
 * 'pustaka' hanya di Pustaka dan ditautkan dari pembahasan.
 */
export const materialCardSchema = z.object({
  title: nonEmpty,
  text: nonEmpty,
  placement: z.enum(['wajib', 'pustaka']),
})
export type MaterialCard = z.infer<typeof materialCardSchema>

const activityChoiceSchema = z.object({ id: nonEmpty, text: nonEmpty, feedback: nonEmpty })

/**
 * Aktivitas pendukung interaktif. Tidak dinilai, tidak menambah poin utama, dan tidak disimpan
 * (Bagian 7: “aktivitas ini melatih penerapan tanpa menambah poin utama”).
 * Semua aktivitas memakai tombol, tanpa seret-lepas (CLAUDE.md › UI).
 */
export const activitySchema = z
  .discriminatedUnion('type', [
    /**
     * Satu pilihan dengan umpan balik, mis. mini-keputusan S3-R1 dan rencana anggaran S3-R3.
     * Tanpa `key` = bahan diskusi tanpa jawaban tunggal; umpan balik tampil netral.
     */
    z.object({
      type: z.literal('choice'),
      /** Dialog singkat sebelum pertanyaan (token {namaP}/{namaL}). */
      dialogue: z.array(z.object({ speaker: z.enum(['namaP', 'namaL']), text: nonEmpty })).optional(),
      prompt: nonEmpty,
      /** Catatan keselamatan atau privasi yang tampil di bawah pertanyaan. */
      note: nonEmpty.optional(),
      options: z.array(activityChoiceSchema).min(2),
      key: nonEmpty.optional(),
    }),
    /** Kartu jurnal untuk refleksi: dibuka satu per satu, tidak dinilai, tidak ada isian yang disimpan. */
    z.object({
      type: z.literal('journal'),
      prompt: nonEmpty,
      cards: z.array(z.object({ id: nonEmpty, title: nonEmpty, question: nonEmpty })).min(1),
    }),
    /** Susun urutan; `steps` ditulis dalam urutan yang tepat, layar menampilkannya teracak tetap. */
    z.object({
      type: z.literal('sequence'),
      prompt: nonEmpty,
      steps: z.array(z.object({ id: nonEmpty, text: nonEmpty })).min(2),
      correctFeedback: nonEmpty,
      retryFeedback: nonEmpty,
    }),
    /** Sorot bagian yang bermasalah; boleh lebih dari satu. */
    z.object({
      type: z.literal('highlight'),
      prompt: nonEmpty,
      items: z.array(activityChoiceSchema).min(2),
      keys: z.array(nonEmpty).min(1),
      correctFeedback: nonEmpty,
      retryFeedback: nonEmpty,
    }),
  ])
  .superRefine((a, ctx) => {
    const ids =
      a.type === 'sequence'
        ? a.steps.map((x) => x.id)
        : a.type === 'choice'
          ? a.options.map((x) => x.id)
          : a.type === 'journal'
            ? a.cards.map((x) => x.id)
            : a.items.map((x) => x.id)
    if (new Set(ids).size !== ids.length) ctx.addIssue({ code: 'custom', message: 'ID aktivitas ganda' })
    const keys = a.type === 'choice' ? (a.key ? [a.key] : []) : a.type === 'highlight' ? a.keys : []
    for (const k of keys) if (!ids.includes(k)) ctx.addIssue({ code: 'custom', path: ['key'], message: `Kunci aktivitas ${k} tidak ada` })
  })
export type Activity = z.infer<typeof activitySchema>

/** Rintangan perjalanan (Bagian 7). */
export const obstacleSchema = z
  .object({
    id: obstacleIdSchema,
    title: nonEmpty,
    ...metaShape,
    ...playableShape,
    format: z.enum(['multiple-choice', 'true-false']),
    /** Langkah praktis setelah pembahasan. */
    solution: nonEmpty,
    /** Nilai Islami yang dipraktikkan (Bagian 1). */
    values: z.array(nonEmpty).min(1),
    /** [ranah utama, ranah tambahan?] (spesifikasi butir 10). */
    domains: z.union([z.tuple([domainSchema]), z.tuple([domainSchema, domainSchema])]),
    halteCard: halteCardSchema,
    /** Pemberitahuan topik sensitif; wajib disertai lightVariant. */
    topicWarning: nonEmpty.optional(),
    lightVariant: lightVariantSchema.optional(),
    /** Aktivitas pendukung (tidak dinilai), mis. kartu jurnal S1-R1. */
    supportActivity: nonEmpty.optional(),
    /** Versi interaktif aktivitas pendukung; boleh lebih dari satu (mis. S3-R3: anggaran lalu tugas). */
    activity: z.union([activitySchema, z.array(activitySchema).min(1)]).optional(),
    /** Kartu materi (Bagian 7). */
    materialCards: z.array(materialCardSchema).optional(),
  })
  .superRefine((o, ctx) => {
    refinePlayable(o, ctx)
    if (o.lightVariant) refinePlayable(o.lightVariant, ctx, ['lightVariant'])
    if (o.topicWarning && !o.lightVariant) {
      ctx.addIssue({ code: 'custom', path: ['lightVariant'], message: 'Rintangan dengan pemberitahuan topik wajib punya varian ringan' })
    }
    if (o.format === 'true-false' && o.options.length !== 2) {
      ctx.addIssue({ code: 'custom', path: ['options'], message: 'Format benar–salah harus punya tepat 2 opsi' })
    }
    if (o.domains[1] && o.domains[1] === o.domains[0]) {
      ctx.addIssue({ code: 'custom', path: ['domains'], message: 'Ranah tambahan tidak boleh sama dengan ranah utama' })
    }
  })
export type Obstacle = z.infer<typeof obstacleSchema>

/** Butir Cek Awal / Cek Akhir (Bagian 11). Tiga opsi A–C. */
export const evaluationItemSchema = z
  .object({
    id: evaluationIdSchema,
    ...metaShape,
    ...playableShape,
    options: z.array(optionSchema).length(3),
    answerKey: z.enum(['A', 'B', 'C']),
    /** Kasus evaluasi di dokumen tidak memuat kalimat pertanyaan terpisah. */
    question: nonEmpty.optional(),
    domain: domainSchema,
    /** Rintangan terkait yang menjadi rujukan belajar (“Rujukan: S3-R1”). */
    relatedObstacles: z.array(obstacleIdSchema).min(1),
  })
  .superRefine((item, ctx) => refinePlayable(item, ctx))
export type EvaluationItem = z.infer<typeof evaluationItemSchema>

/** Baris dialog; pembicara memakai token nama karakter (spesifikasi butir 6). */
export const dialogueLineSchema = z.object({
  speaker: z.enum(['namaP', 'namaL']),
  text: nonEmpty,
})

/** File src/content/stations/s<n>.json */
export const stationFileSchema = z
  .object({
    station: z.number().int().min(1).max(4),
    title: nonEmpty,
    city: nonEmpty,
    setting: nonEmpty,
    dialogue: z.array(dialogueLineSchema).min(1),
    learningGoal: nonEmpty,
    /** Materi pembuka, satu kalimat per elemen (ditampilkan bertahap). */
    openingMaterial: z.array(nonEmpty).min(1),
    obstacles: z.array(obstacleSchema).min(1),
  })
  .superRefine((file, ctx) => {
    file.obstacles.forEach((o, i) => {
      const expected = `S${file.station}-R${i + 1}`
      if (o.id !== expected) {
        ctx.addIssue({ code: 'custom', path: ['obstacles', i, 'id'], message: `Urutan rintangan: diharapkan ${expected}, ditemukan ${o.id}` })
      }
    })
  })
export type StationFile = z.infer<typeof stationFileSchema>

/** File src/content/evaluation/set-<a|b>.json */
export const evaluationSetFileSchema = z
  .object({
    set: z.enum(['A', 'B']),
    title: nonEmpty,
    items: z.array(evaluationItemSchema).min(1),
  })
  .superRefine((file, ctx) => {
    const ids = new Set<string>()
    file.items.forEach((item, i) => {
      if (!item.id.startsWith(file.set)) {
        ctx.addIssue({ code: 'custom', path: ['items', i, 'id'], message: `Butir ${item.id} bukan milik Set ${file.set}` })
      }
      if (ids.has(item.id)) {
        ctx.addIssue({ code: 'custom', path: ['items', i, 'id'], message: `ID ganda: ${item.id}` })
      }
      ids.add(item.id)
    })
  })
export type EvaluationSetFile = z.infer<typeof evaluationSetFileSchema>

/** src/content/config.json — konfigurasi konten prototipe (spesifikasi butir 1). */
export const contentConfigSchema = z.object({
  /** Butir Set A yang dipakai (Bagian 11: 12 kasus). */
  cekAwalItems: z.array(evaluationIdSchema).min(1),
  /** Butir Cek Akhir di Stasiun Harapan (Bagian 11: Set B, 12 kasus). */
  cekAkhirItems: z.array(evaluationIdSchema).min(1),
  /**
   * Urutan set (Bagian 11A, untuk penelitian). 'tetap': Set A di Cek Awal, Set B di Cek Akhir.
   * 'acak': setiap perjalanan baru diundi; bila Set B keluar lebih dulu, butir cekAkhirItems dipakai di Cek Awal.
   */
  researchSetOrder: z.enum(['tetap', 'acak']).default('tetap'),
})
export type ContentConfig = z.infer<typeof contentConfigSchema>

/** src/content/characters.json — nama karakter (spesifikasi butir 6 dan 17). */
export const charactersSchema = z.object({
  namaP: nonEmpty,
  namaL: nonEmpty,
  /** true = nilai sementara, menunggu keputusan Raisa. */
  provisional: z.boolean(),
})
export type Characters = z.infer<typeof charactersSchema>

/** src/content/help-contacts.json (spesifikasi butir 13). */
export const helpContactSchema = z.object({
  name: nonEmpty,
  channels: z
    .array(
      z.object({
        type: z.enum(['telepon', 'whatsapp', 'web', 'datang-langsung']),
        value: nonEmpty,
        /** Teks tampilan bila berbeda dari nilai tautan, mis. "119 ekstensi 8". */
        label: nonEmpty.optional(),
      }),
    )
    .min(1),
  scope: nonEmpty,
  /** Siapa yang dilayani; dipakai untuk memilih kontak yang ditampilkan. */
  audience: z.enum(['perempuan-dan-anak', 'semua']),
  hours: nonEmpty,
  source: nonEmpty.nullable(),
  /** Ada data (nomor, jam, sumber) yang masih perlu diverifikasi. */
  needsVerification: z.boolean(),
  reviewedAt: isoDateSchema,
})
export const helpContactsFileSchema = z.object({ contacts: z.array(helpContactSchema).min(1) })
export type HelpContact = z.infer<typeof helpContactSchema>

/** src/content/ui-text.json — teks UI tetap (spesifikasi butir 16). */
export const uiTextSchema = z.record(z.string().regex(/^[a-zA-Z0-9]+(\.[a-zA-Z0-9]+)*$/), nonEmpty)
export type UiText = z.infer<typeof uiTextSchema>

/** src/content/references.json — daftar rujukan Bagian 15 dokumen konsep. */
export const referenceSchema = z.object({
  ref: sourceRefSchema,
  title: nonEmpty,
  note: nonEmpty.optional(),
  url: z.url().optional(),
})
export const referencesFileSchema = z.object({ references: z.array(referenceSchema).min(1) })
export type Reference = z.infer<typeof referenceSchema>

/** src/content/library.json — isi Pustaka (spesifikasi butir 15). */
export const verseRefSchema = z.object({
  surah: nonEmpty,
  ref: z.string().regex(/^\d+:\d+$/),
  theme: nonEmpty,
  /** Terjemahan belum ditampilkan sampai penasihat nilai Islami memilih terjemahan resmi. */
  translation: nonEmpty.nullable(),
  translationSource: nonEmpty.nullable(),
})
export const libraryFileSchema = z.object({ verses: z.array(verseRefSchema) })
export type VerseRef = z.infer<typeof verseRefSchema>

/** src/content/places.json — peta “Jelajah Jawa Barat” (Bagian 6 dokumen konsep; spesifikasi butir 18 dan 20). */
export const stationPlaceSchema = z.object({
  station: z.number().int().min(1).max(4),
  city: nonEmpty,
  stationName: nonEmpty,
  theme: nonEmpty,
  ticketName: nonEmpty,
  environment: nonEmpty,
  buildingReference: nonEmpty,
  buildingSources: z.array(sourceRefSchema),
  /** Tepat satu tempat ikonik per jalur, dengan teks alternatif berbahasa Indonesia. */
  iconicPlace: z.object({
    name: nonEmpty,
    alt: nonEmpty.regex(/^Ilustrasi /, 'Teks alternatif diawali “Ilustrasi …”'),
    alternatives: z.array(nonEmpty),
  }),
  /** Catatan kecil di jalur menuju stasiun (satu atau dua kalimat). */
  routeNote: nonEmpty,
  routeNoteSources: z.array(sourceRefSchema).optional(),
  /** Baris penghubung ke tema (opsional di dokumen). */
  themeLine: nonEmpty.optional(),
  /** true = draf, menunggu konfirmasi Raisa (Bagian 0, keputusan 5 dan 7). */
  provisional: z.boolean(),
  /** Slot ilustrasi (illustrations.json); tanpa nilai = belum ada gambar. */
  images: z
    .object({ small: nonEmpty.optional(), large: nonEmpty.optional(), iconic: nonEmpty.optional() })
    .optional(),
})
export type StationPlace = z.infer<typeof stationPlaceSchema>

export const placesFileSchema = z
  .object({
    mapTitle: nonEmpty,
    routeDisclaimer: nonEmpty,
    stations: z.array(stationPlaceSchema).length(4),
    harapan: z.object({
      name: nonEmpty,
      displayName: nonEmpty,
      fictional: z.literal(true),
      description: nonEmpty,
      badgeName: nonEmpty,
      provisional: z.boolean(),
      /** Slot ilustrasi (illustrations.json). */
      image: nonEmpty.optional(),
    }),
  })
  .superRefine((file, ctx) => {
    file.stations.forEach((s, i) => {
      if (s.station !== i + 1) {
        ctx.addIssue({ code: 'custom', path: ['stations', i, 'station'], message: `Urutan stasiun: diharapkan ${i + 1}` })
      }
    })
  })
export type PlacesFile = z.infer<typeof placesFileSchema>

// --- Peristiwa cerita (Bagian 8; aturan 5 dan 6) --------------------------------

/** Adegan statis tiga panel. Teks panel boleh memuat token {namaP}/{namaL}. */
export const storyEventContentSchema = z.object({
  id: z.enum(['gangguan-kereta', 'gempa-ringan']),
  title: nonEmpty,
  panels: z.array(nonEmpty).length(3),
  /** Slot ilustrasi per panel (illustrations.json), urut sama dengan panels. */
  images: z.array(nonEmpty).length(3).optional(),
  message: nonEmpty,
  /** true = teks masih draf dan perlu ditinjau Raisa. */
  draft: z.boolean(),
})
export type StoryEventContent = z.infer<typeof storyEventContentSchema>

export const storyEventsFileSchema = z.object({ events: z.array(storyEventContentSchema) })

// --- Ilustrasi (brief aset/brief-ilustrasi-sprint4.md) ---------------------------

/**
 * Slot ilustrasi. File ada di src/assets/ilustrasi/. Gambar informatif wajib punya alt berbahasa
 * Indonesia; gambar dekoratif memakai alt kosong. placeholder = gambar sementara yang masih perlu
 * diganti. Sebagian besar gambar disusun oleh scripts/ilustrasi/gen.py.
 */
export const illustrationSlotSchema = z
  .object({
    id: nonEmpty,
    file: z.string().regex(/^[a-z0-9-]+.(svg|webp|png)$/),
    alt: z.string(),
    decorative: z.boolean(),
    placeholder: z.boolean(),
  })
  .refine((s) => s.decorative === (s.alt.trim() === ''), {
    message: 'Gambar informatif wajib punya alt; gambar dekoratif memakai alt kosong',
  })
export type IllustrationSlot = z.infer<typeof illustrationSlotSchema>
export const illustrationsFileSchema = z.object({ slots: z.array(illustrationSlotSchema) })
