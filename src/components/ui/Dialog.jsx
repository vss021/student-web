import { useEffect, useId, useRef } from 'react'
import { Button } from './Button.jsx'

/**
 * Modal built on the native <dialog>, which provides the focus trap, Escape, an inert page
 * behind it and focus return. Render it only while it should be open.
 */
export function Dialog({ title, onClose, children }) {
  const ref = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      // Browsers may close on a second Escape without asking. (Ignore the late event from a reopened dialog.)
      onClose={(event) => {
        if (!event.currentTarget.open) onClose()
      }}
      className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg animate-dialog-in overflow-y-auto rounded-xl border border-border bg-surface p-4 text-foreground shadow-xl backdrop:bg-black/50 sm:p-6"
    >
      <div className="mb-4 flex items-start justify-between gap-4">
        <h2 id={titleId} className="min-w-0 break-words text-xl font-bold text-primary">
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="-mr-2 -mt-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-2xl text-muted transition-colors duration-150 hover:bg-surface-hover hover:text-danger"
        >
          <span aria-hidden="true">×</span>
        </button>
      </div>
      {children}
    </dialog>
  )
}

export function ConfirmDialog({ title, message, confirmLabel, loading, onConfirm, onClose }) {
  return (
    <Dialog title={title} onClose={onClose}>
      <p className="break-words">{message}</p>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="danger" loading={loading} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Dialog>
  )
}
