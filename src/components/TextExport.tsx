import { Copy, Download } from 'lucide-react'
import { useState } from 'react'
import { buttonClass } from '@/components/ui/button'
import { canDownload, copyText, downloadText } from '@/lib/files'
import { t } from '@/lib/text'

type Status = 'idle' | 'downloaded' | 'copied' | 'unavailable'

/**
 * Tombol unduh (.txt) dan salin untuk teks yang dibuat di perangkat. Di aplikasi Android,
 * unduhan lewat tautan tidak tersedia, sehingga hanya tombol salin yang tampil.
 * `build` dipanggil saat tombol ditekan agar teks tidak dibuat sebelum diminta.
 */
export function TextExport({
  filename,
  build,
  downloadLabel,
  copyLabel,
}: {
  filename: string
  build: () => string
  downloadLabel: string
  copyLabel: string
}) {
  const [status, setStatus] = useState<Status>('idle')
  const [download] = useState(canDownload)
  return (
    <div className="space-y-2">
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        {download && (
          <button
            type="button"
            className={buttonClass('secondary')}
            onClick={() => setStatus(downloadText(filename, build()) ? 'downloaded' : 'unavailable')}
          >
            <Download aria-hidden className="size-4" />
            {downloadLabel}
          </button>
        )}
        <button
          type="button"
          className={buttonClass(download ? 'quiet' : 'secondary')}
          onClick={() => void copyText(build()).then((ok) => setStatus(ok ? 'copied' : 'unavailable'))}
        >
          <Copy aria-hidden className="size-4" />
          {copyLabel}
        </button>
      </div>
      <p role="status" className="text-sm">
        {status === 'downloaded'
          ? t('download.done')
          : status === 'copied'
            ? t('export.copied')
            : status === 'unavailable'
              ? t('export.unavailable')
              : ''}
      </p>
    </div>
  )
}
