import { Button } from '../../../components/ui/Button.jsx'
import { Pagination } from '../../../components/ui/Pagination.jsx'
import { EmptyState, QueryBoundary } from '../../../components/ui/states.jsx'
import { useAssignments } from '../hooks/useAssignments.js'

/** Filtered, paged assignments with all their states; `children` renders the rows. */
export function AssignmentList({ filters, emptyText, children }) {
  const query = useAssignments(filters.query)
  return (
    <QueryBoundary query={query}>
      {({ data, meta }) => (
        <div aria-busy={query.isPlaceholderData} className={query.isPlaceholderData ? 'opacity-60' : undefined}>
          {data.length > 0 ? (
            children(data)
          ) : filters.isFiltered || meta.page > 1 ? (
            <EmptyState title="Nothing matches">
              <Button variant="outline" className="mt-3" onClick={filters.clear}>
                Clear filters
              </Button>
            </EmptyState>
          ) : (
            <EmptyState title="No assignments found.">{emptyText}</EmptyState>
          )}
          <Pagination meta={meta} onPage={(page) => filters.change({ page: String(page) })} />
        </div>
      )}
    </QueryBoundary>
  )
}
