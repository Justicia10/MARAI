/**
 * Pemeriksaan bank soal sesuai Lampiran B (docs/konsep-marai-v1.2.md).
 * Fungsi murni, dipakai oleh scripts/check-soal.ts dan oleh test.
 */

/** Rasio maksimum panjang opsi terpanjang / terpendek (Lampiran B butir 2). */
export const MAX_LENGTH_RATIO = 1.2

/**
 * “Kunci menjadi opsi terpanjang pada tidak lebih dari sekitar sepertiga soal.”
 * “Sekitar” ditafsirkan sebagai pembulatan ke atas: gagal bila > ceil(n / 3).
 */
export function maxKeyLongestAllowed(itemCount: number): number {
  return Math.ceil(itemCount / 3)
}

/**
 * “Sebaran posisi kunci tidak menumpuk pada satu huruf.”
 * Dokumen tidak memberi angka; ambang sementara: satu posisi tidak boleh
 * memegang lebih dari separuh kunci, untuk set berisi ≥ 4 butir.
 * Perlu dikonfirmasi pemilik konsep.
 */
export const MAX_KEY_POSITION_SHARE = 0.5
export const MIN_ITEMS_FOR_POSITION_CHECK = 4

export type Severity = 'error' | 'warning'
export interface Finding {
  severity: Severity
  itemId: string
  message: string
}

export interface CheckableChoice {
  id: string
  text: string
  halfRight?: boolean | undefined
}
export interface CheckableItem {
  id: string
  options: CheckableChoice[]
  answerKey: string
  reasons: CheckableChoice[]
  reasonKey: string
}

/** Panjang teks dalam karakter Unicode, setelah spasi tepi dibuang. */
export function textLength(text: string): number {
  return [...text.trim()].length
}

export function lengthRatio(choices: CheckableChoice[]): number {
  const lengths = choices.map((c) => textLength(c.text))
  const min = Math.min(...lengths)
  const max = Math.max(...lengths)
  return min === 0 ? Number.POSITIVE_INFINITY : max / min
}

/** True bila kunci adalah opsi terpanjang (termasuk seri di posisi terpanjang). */
export function keyIsLongest(choices: CheckableChoice[], key: string): boolean {
  const keyChoice = choices.find((c) => c.id === key)
  if (!keyChoice) return false
  const keyLen = textLength(keyChoice.text)
  return choices.every((c) => textLength(c.text) <= keyLen)
}

export function checkLengthRatio(item: CheckableItem): Finding[] {
  const findings: Finding[] = []
  for (const [label, choices] of [['opsi tindakan', item.options], ['pilihan alasan', item.reasons]] as const) {
    const ratio = lengthRatio(choices)
    if (ratio > MAX_LENGTH_RATIO) {
      findings.push({
        severity: 'error',
        itemId: item.id,
        message: `Rasio panjang ${label} ${ratio.toFixed(2)} > ${MAX_LENGTH_RATIO}`,
      })
    }
  }
  return findings
}

/** Pemeriksaan tingkat set: kunci terpanjang dan sebaran posisi kunci. */
export function checkSet(setName: string, items: CheckableItem[]): Finding[] {
  const findings: Finding[] = []
  const n = items.length
  if (n === 0) return findings

  // Kunci tindakan sebagai opsi terpanjang.
  const longest = items.filter((it) => keyIsLongest(it.options, it.answerKey))
  const allowed = maxKeyLongestAllowed(n)
  if (longest.length > allowed) {
    findings.push({
      severity: 'error',
      itemId: setName,
      message: `Kunci menjadi opsi terpanjang pada ${longest.length} dari ${n} soal (maks. ${allowed}): ${longest.map((i) => i.id).join(', ')}`,
    })
  } else if (longest.length === 0 && n >= 6) {
    findings.push({
      severity: 'warning',
      itemId: setName,
      message: `Kunci tidak pernah menjadi opsi terpanjang (${n} soal); pola ini juga dapat menjadi petunjuk`,
    })
  }

  // Sebaran posisi kunci tindakan dan kunci alasan.
  for (const [label, keyOf] of [
    ['kunci tindakan', (it: CheckableItem) => it.answerKey],
    ['kunci alasan', (it: CheckableItem) => it.reasonKey],
  ] as const) {
    const counts = countBy(items.map(keyOf))
    if (n >= MIN_ITEMS_FOR_POSITION_CHECK) {
      for (const [pos, count] of counts) {
        if (count / n > MAX_KEY_POSITION_SHARE) {
          findings.push({
            severity: 'error',
            itemId: setName,
            message: `Posisi ${label} menumpuk di "${pos}": ${count} dari ${n} soal`,
          })
        }
      }
    }
  }
  return findings
}

/** Kartu Halte Jeda: 40–70 kata, dihitung dari judul, tiga poin, dan ajakan (spesifikasi butir 3). */
export const HALTE_CARD_MIN_WORDS = 40
export const HALTE_CARD_MAX_WORDS = 70

export function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length
}

export function checkHalteCard(
  obstacleId: string,
  card: { title: string; points: string[]; prompt: string },
): Finding[] {
  const words = wordCount([card.title, ...card.points, card.prompt].join(' '))
  if (words < HALTE_CARD_MIN_WORDS || words > HALTE_CARD_MAX_WORDS) {
    return [{
      severity: 'error',
      itemId: obstacleId,
      message: `Kartu Halte Jeda ${words} kata (harus ${HALTE_CARD_MIN_WORDS}–${HALTE_CARD_MAX_WORDS})`,
    }]
  }
  return []
}

/** Token `{nama}` di teks; hanya token yang diizinkan yang boleh muncul. */
export function unknownTokens(text: string, allowed: readonly string[]): string[] {
  return [...text.matchAll(/\{([^{}]+)\}/g)].map((m) => m[1]!).filter((t) => !allowed.includes(t))
}

/**
 * Frasa yang dilarang di teks UI (CLAUDE.md › UI, aksesibilitas, dan bahasa).
 * “gagal” bergantung konteks, jadi hanya peringatan.
 */
const FORBIDDEN_UI: { pattern: RegExp; label: string; severity: Severity }[] = [
  { pattern: /\b(tidak\s+)?layak\s+menikah\b/i, label: 'layak/tidak layak menikah', severity: 'error' },
  { pattern: /\bsiap\s+\d+\s*%/i, label: 'siap X%', severity: 'error' },
  { pattern: /\bperingkat\b/i, label: 'peringkat', severity: 'error' },
  { pattern: /\bgagal\b/i, label: 'gagal', severity: 'warning' },
]

export function checkUiText(key: string, text: string): Finding[] {
  return FORBIDDEN_UI.filter((f) => f.pattern.test(text)).map((f) => ({
    severity: f.severity,
    itemId: `ui-text:${key}`,
    message: `Memuat frasa terlarang “${f.label}”`,
  }))
}

export function keyDistribution(items: CheckableItem[], part: 'action' | 'reason'): Record<string, number> {
  return Object.fromEntries(countBy(items.map((it) => (part === 'action' ? it.answerKey : it.reasonKey))))
}

function countBy(values: string[]): Map<string, number> {
  const m = new Map<string, number>()
  for (const v of values) m.set(v, (m.get(v) ?? 0) + 1)
  return new Map([...m.entries()].sort(([a], [b]) => a.localeCompare(b)))
}
