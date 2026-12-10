/**
 * Aktivitas pendukung (Bagian 7). Fungsi murni untuk memeriksa jawaban aktivitas.
 * Hasilnya hanya untuk umpan balik: tidak pernah mengubah poin, status, atau penyimpanan
 * (aktivitas “melatih penerapan tanpa menambah poin utama”).
 */

/** Susunan tepat bila semua langkah dipakai tepat sekali dan urutannya sama. */
export function isSequenceCorrect(correctOrder: readonly string[], chosen: readonly string[]): boolean {
  return chosen.length === correctOrder.length && chosen.every((id, i) => id === correctOrder[i])
}

/**
 * Urutan tampilan langkah yang tetap tetapi tidak sama dengan urutan benar: diputar satu posisi
 * (pengacakan tidak dipakai di prototipe, Bagian 13).
 */
export function displayOrder<T>(steps: readonly T[]): T[] {
  if (steps.length < 2) return [...steps]
  return [...steps.slice(1), steps[0]!]
}

export interface HighlightCheck {
  correct: boolean
  /** Bagian bermasalah yang belum dipilih. */
  missed: string[]
  /** Bagian yang dipilih padahal bukan masalah. */
  extra: string[]
}

export function checkHighlight(keys: readonly string[], selected: readonly string[]): HighlightCheck {
  const missed = keys.filter((k) => !selected.includes(k))
  const extra = selected.filter((s) => !keys.includes(s))
  return { correct: missed.length === 0 && extra.length === 0, missed, extra }
}
