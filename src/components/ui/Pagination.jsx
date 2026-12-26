import { Button } from './Button.jsx'

export function Pagination({ meta, onPage }) {
  if (meta.totalPages <= 1 && meta.page === 1) return null
  return (
    <nav aria-label="Pages" className="mt-4 flex flex-wrap items-center justify-between gap-3">
      <Button variant="outline" disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)}>
        Previous
      </Button>
      <span aria-live="polite" className="text-sm text-muted">
        Page {meta.page} of {meta.totalPages}
      </span>
      <Button variant="outline" disabled={meta.page >= meta.totalPages} onClick={() => onPage(meta.page + 1)}>
        Next
      </Button>
    </nav>
  )
}
