import { Square, Volume2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { buttonClass } from '@/components/ui/button'
import { narrationRate } from '@/game/settings'
import { getSynth, speak, stopSpeaking } from '@/lib/speech'
import { t } from '@/lib/text'
import { useSettings } from '@/state/settings'

/**
 * Tombol narasi suara opsional (Bagian 10 dan 12). Teks selalu tampil di layar; suara hanya
 * diputar setelah tombol ditekan, berhenti saat teks berganti atau layar ditinggalkan.
 * Tidak tampil bila browser tidak mendukung atau narasi dimatikan di Pengaturan.
 */
export function Narrate({ text }: { text: string }) {
  const { settings } = useSettings()
  const [speaking, setSpeaking] = useState(false)
  const [synth] = useState(getSynth)
  const rate = narrationRate(settings)

  // Teks berganti (panel berikutnya) atau komponen dilepas: hentikan suara yang sedang berjalan.
  useEffect(() => {
    return () => {
      stopSpeaking(synth)
      setSpeaking(false)
    }
  }, [text, synth])

  if (!synth || rate === null) return null

  const toggle = () => {
    if (speaking) {
      stopSpeaking(synth)
      setSpeaking(false)
      return
    }
    if (speak(synth, text, rate, { onEnd: () => setSpeaking(false) })) setSpeaking(true)
  }

  return (
    <button type="button" className={buttonClass('quiet', 'justify-start px-0')} onClick={toggle}>
      {speaking ? <Square aria-hidden className="size-4" /> : <Volume2 aria-hidden className="size-4" />}
      {speaking ? t('narration.stop') : t('narration.listen')}
    </button>
  )
}
