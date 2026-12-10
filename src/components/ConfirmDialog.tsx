import { useEffect, useRef } from 'react'
import { buttonClass } from '@/components/ui/button'

/**
 * Dialog konfirmasi dengan elemen <dialog> bawaan: fokus terkurung, Escape menutup.
 * Dipakai untuk “Mulai perjalanan baru” (aturan 11).
 */
export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: {
  open: boolean
  title: string
  body: string
  confirmLabel: string
  cancelLabel: string
  onConfirm: () => void
  onCancel: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) {
      if (typeof d.showModal === 'function') d.showModal()
      else d.setAttribute('open', '')
    } else if (!open && d.open) {
      if (typeof d.close === 'function') d.close()
      else d.removeAttribute('open')
    }
  }, [open])
  return (
    <dialog
      ref={ref}
      aria-labelledby="confirm-title"
      aria-describedby="confirm-body"
      onCancel={(e) => {
        e.preventDefault()
        onCancel()
      }}
      className="m-auto w-[min(92vw,28rem)] rounded-3xl border-2 border-ink bg-paper p-6 text-ink backdrop:bg-ink/50"
    >
      <h2 id="confirm-title" className="text-xl font-extrabold">
        {title}
      </h2>
      <p id="confirm-body" className="mt-2">
        {body}
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row-reverse">
        <button type="button" className={buttonClass('primary')} onClick={onConfirm}>
          {confirmLabel}
        </button>
        <button type="button" className={buttonClass('secondary')} onClick={onCancel} autoFocus>
          {cancelLabel}
        </button>
      </div>
    </dialog>
  )
}
