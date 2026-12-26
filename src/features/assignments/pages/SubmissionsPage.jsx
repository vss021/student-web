import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Card } from '../../../components/ui/Card.jsx'
import { Pagination } from '../../../components/ui/Pagination.jsx'
import { EmptyState, QueryBoundary } from '../../../components/ui/states.jsx'
import { formatDeadline } from '../../../lib/date.js'
import { SubmissionCard } from '../components/SubmissionCard.jsx'
import { useAssignment, useSubmissions } from '../hooks/useAssignments.js'

const PAGE_SIZE = 20

export default function SubmissionsPage() {
  const { id } = useParams()
  const [page, setPage] = useState(1)
  const assignment = useAssignment(id)
  const submissions = useSubmissions(id, { page, limit: PAGE_SIZE })

  return (
    <>
      <Link to="/teacher" className="mb-4 inline-flex min-h-11 items-center text-primary underline">
        Back to dashboard
      </Link>
      <h1 className="text-3xl font-bold text-primary [overflow-wrap:anywhere]">
        Submissions{assignment.data && `: ${assignment.data.title}`}
      </h1>
      <p className="mb-6 mt-1 min-h-6 text-muted">
        {assignment.data && `${assignment.data.subject} · due ${formatDeadline(assignment.data.deadline)}`}
      </p>
      <QueryBoundary query={submissions}>
        {({ data, meta }) =>
          data.length === 0 ? (
            <Card>
              <EmptyState title="No submissions yet">Student work appears here as it comes in.</EmptyState>
            </Card>
          ) : (
            <>
              <div className="space-y-6">
                {data.map((submission) => (
                  // New work from the student remounts the card, resetting its form.
                  <SubmissionCard key={`${submission._id}-${submission.submittedAt}`} submission={submission} />
                ))}
              </div>
              <Pagination meta={meta} onPage={setPage} />
            </>
          )
        }
      </QueryBoundary>
    </>
  )
}
