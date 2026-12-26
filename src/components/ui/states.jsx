import { Button } from './Button.jsx'

export const Skeleton = ({ rows = 5, label = 'Loading' }) => (
  <div role="status" aria-label={label} className="space-y-3">
    {Array.from({ length: rows }, (_, i) => (
      <div key={i} className="h-12 animate-pulse rounded-lg bg-border/60" />
    ))}
  </div>
)

export const EmptyState = ({ title, children }) => (
  <div className="py-10 text-center">
    <p className="font-semibold">{title}</p>
    <div className="mt-1 text-muted">{children}</div>
  </div>
)

export const ErrorState = ({ error, onRetry }) => {
  const retryable = !error.status || error.status >= 500
  return (
    <div role="alert" className="py-10 text-center">
      <p className="mb-4">{error.message}</p>
      {retryable && (
        <Button variant="outline" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}

/** Loading, error and data states of one query. */
export function QueryBoundary({ query, rows, children }) {
  if (query.data !== undefined) return children(query.data)
  if (query.isError) return <ErrorState error={query.error} onRetry={() => query.refetch()} />
  return <Skeleton rows={rows} />
}

export const FormError = ({ children }) =>
  children ? (
    <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-danger">
      {children}
    </p>
  ) : null
