/**
 * Narasi suara opsional lewat Web Speech API bawaan browser (Bagian 10 dan 12).
 * - Tidak pernah diputar otomatis: hanya setelah pemain menekan tombol.
 * - Teks yang dibacakan hanya teks aplikasi (pesan penutup, peristiwa cerita, dialog pembuka),
 *   tidak pernah jawaban atau refleksi pemain.
 * - Semua akses dibungkus try/catch; tanpa dukungan browser, tombol tidak ditampilkan.
 */

export type SpeechSynth = Pick<SpeechSynthesis, 'speak' | 'cancel' | 'getVoices'>

export interface VoiceLike {
  lang: string
  localService: boolean
  default?: boolean
}

export function getSynth(): SpeechSynth | null {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null
    if (typeof window.SpeechSynthesisUtterance !== 'function') return null
    return window.speechSynthesis
  } catch {
    return null
  }
}

/**
 * Memilih suara bahasa Indonesia. Suara di perangkat (localService) didahulukan agar teks
 * tidak perlu dikirim ke layanan suara daring browser. null = biarkan browser memilih dari lang.
 */
export function pickIndonesianVoice<V extends VoiceLike>(voices: readonly V[]): V | null {
  const id = voices.filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith('id'))
  return id.find((v) => v.localService) ?? id[0] ?? null
}

export function hasIndonesianVoice(voices: readonly VoiceLike[]): boolean {
  return pickIndonesianVoice(voices) !== null
}

/** Membacakan teks; menghentikan narasi lain lebih dulu. Mengembalikan false bila gagal. */
export function speak(
  synth: SpeechSynth,
  text: string,
  rate: number,
  handlers: { onEnd: () => void },
): boolean {
  try {
    synth.cancel()
    const utterance = new window.SpeechSynthesisUtterance(text)
    utterance.lang = 'id-ID'
    utterance.rate = rate
    const voice = pickIndonesianVoice(synth.getVoices())
    if (voice) utterance.voice = voice
    utterance.onend = handlers.onEnd
    utterance.onerror = handlers.onEnd
    synth.speak(utterance)
    return true
  } catch {
    return false
  }
}

export function stopSpeaking(synth: SpeechSynth | null): void {
  try {
    synth?.cancel()
  } catch {
    // Abaikan: tidak ada yang perlu dihentikan.
  }
}
