import { useSearchParams } from 'react-router-dom'

const PAGE_SIZE = 10
const MAX_PAGE = 10_000

// Hand-edited or outdated links must not produce a request the API rejects.
const PARSERS = {
  search: (value) => value.slice(0, 100),
  subject: (value) => value.slice(0, 80),
  status: (value) => (['upcoming', 'overdue'].includes(value) ? value : ''),
  mine: (value) => (value === 'true' ? value : ''),
}

/** List filters kept in the URL, so a view survives reload and can be shared. */
export function useAssignmentFilters() {
  const [params, setParams] = useSearchParams()
  const page = Math.min(MAX_PAGE, Math.max(1, Number.parseInt(params.get('page'), 10) || 1))
  const values = Object.fromEntries(
    Object.entries(PARSERS).map(([name, parse]) => [name, parse(params.get(name) ?? '')]),
  )

  const change = (changes) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        next.delete('page')
        for (const [name, value] of Object.entries(changes)) {
          if (value) next.set(name, value)
          else next.delete(name)
        }
        return next
      },
      { replace: true },
    )

  const active = Object.fromEntries(Object.entries(values).filter(([, value]) => value))
  return {
    values,
    isFiltered: Object.keys(active).length > 0,
    query: { ...active, page, limit: PAGE_SIZE },
    change,
    clear: () => setParams({}, { replace: true }),
  }
}
