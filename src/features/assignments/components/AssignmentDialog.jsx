import { Dialog } from '../../../components/ui/Dialog.jsx'
import { QueryBoundary } from '../../../components/ui/states.jsx'
import { formatDateTime, formatDeadline } from '../../../lib/date.js'
import { useAssignment } from '../hooks/useAssignments.js'
import { WorkBadge } from './StatusBadges.jsx'
import { SubmissionForm } from './SubmissionForm.jsx'
import { WorkContent } from './WorkContent.jsx'

const Detail = ({ label, children }) => (
  <div>
    <dt className="inline font-semibold">{label}: </dt>
    <dd className="inline whitespace-pre-wrap break-words">{children}</dd>
  </div>
)

function MarkedWork({ work }) {
  return (
    <div className="space-y-4">
      <p className="text-lg font-semibold">Marks: {work.marks}/100</p>
      {work.feedback && (
        <div>
          <h4 className="font-semibold">Teacher feedback</h4>
          <p className="whitespace-pre-wrap break-words">{work.feedback}</p>
        </div>
      )}
      <div>
        <h4 className="font-semibold">Your answer</h4>
        <WorkContent work={work} />
      </div>
    </div>
  )
}

export function AssignmentDialog({ id, onClose }) {
  const query = useAssignment(id)
  return (
    <Dialog title="Assignment Details" onClose={onClose}>
      <QueryBoundary query={query} rows={4}>
        {(assignment) => (
          <>
            <dl className="space-y-2">
              <Detail label="Title">{assignment.title}</Detail>
              <Detail label="Description">{assignment.description || 'None'}</Detail>
              <Detail label="Subject">{assignment.subject}</Detail>
              <Detail label="Deadline">{formatDeadline(assignment.deadline)}</Detail>
              <Detail label="Created By">{assignment.createdBy?.name ?? 'N/A'}</Detail>
              <Detail label="Created At">{formatDateTime(assignment.createdAt)}</Detail>
            </dl>
            <section className="mt-6 border-t border-border pt-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-bold">Your work</h3>
                <WorkBadge assignment={assignment} />
              </div>
              {assignment.mySubmission && (
                <p className="mb-3 text-sm text-muted">
                  Submitted {formatDateTime(assignment.mySubmission.submittedAt)}
                </p>
              )}
              {assignment.mySubmission?.reviewedAt ? (
                <MarkedWork work={assignment.mySubmission} />
              ) : (
                <SubmissionForm assignment={assignment} onDone={onClose} />
              )}
            </section>
          </>
        )}
      </QueryBoundary>
    </Dialog>
  )
}
