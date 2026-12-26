import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '../../../components/ui/Button.jsx'
import { Card } from '../../../components/ui/Card.jsx'
import { ConfirmDialog } from '../../../components/ui/Dialog.jsx'
import { buttonStyles } from '../../../components/ui/buttonStyles.js'
import { formatDeadline } from '../../../lib/date.js'
import { AssignmentFilters } from '../components/AssignmentFilters.jsx'
import { AssignmentForm } from '../components/AssignmentForm.jsx'
import { AssignmentList } from '../components/AssignmentList.jsx'
import { DeadlineBadge } from '../components/StatusBadges.jsx'
import { useAssignmentFilters } from '../hooks/useAssignmentFilters.js'
import { useDeleteAssignment } from '../hooks/useAssignments.js'

function OwnerActions({ assignment, onEdit, onDelete }) {
  const { _id, title, submissions } = assignment
  const waiting = submissions.toReview > 0 ? `, ${submissions.toReview} to mark` : ''
  return (
    <div className="flex flex-wrap gap-2">
      <Link to={`/teacher/assignments/${_id}/submissions`} className={buttonStyles('outline')}>
        Submissions ({submissions.total}
        {waiting})<span className="sr-only"> for {title}</span>
      </Link>
      <Button variant="outline" aria-label={`Edit ${title}`} onClick={() => onEdit(assignment)}>
        Edit
      </Button>
      <Button variant="danger" aria-label={`Delete ${title}`} onClick={() => onDelete(assignment)}>
        Delete
      </Button>
    </div>
  )
}

// Explicit roles keep the table announced as one while CSS stacks it on small screens.
function AssignmentTable({ assignments, onEdit, onDelete }) {
  return (
    <table role="table" className="block w-full text-left lg:table">
      <caption className="sr-only">All assignments</caption>
      <thead role="rowgroup" className="sr-only bg-background lg:not-sr-only lg:table-header-group">
        <tr role="row">
          <th role="columnheader" scope="col" className="p-3">Title</th>
          <th role="columnheader" scope="col" className="p-3">Subject</th>
          <th role="columnheader" scope="col" className="p-3">Deadline</th>
          <th role="columnheader" scope="col" className="p-3">Actions</th>
        </tr>
      </thead>
      <tbody role="rowgroup" className="block lg:table-row-group">
        {assignments.map((assignment) => (
          <tr key={assignment._id} role="row" className="block border-b border-border py-3 lg:table-row lg:py-0">
            <td role="cell" className="block px-3 py-1 font-medium [overflow-wrap:anywhere] lg:table-cell lg:py-3">
              {assignment.title}
            </td>
            <td role="cell" className="block px-3 py-1 [overflow-wrap:anywhere] lg:table-cell lg:min-w-32 lg:py-3">{assignment.subject}</td>
            <td role="cell" className="block px-3 py-1 lg:table-cell lg:py-3">
              <span className="mr-2 whitespace-nowrap">{formatDeadline(assignment.deadline)}</span>
              <DeadlineBadge status={assignment.status} />
            </td>
            <td role="cell" className="block px-3 py-1 lg:table-cell lg:py-3">
              {assignment.isOwner ? (
                <OwnerActions assignment={assignment} onEdit={onEdit} onDelete={onDelete} />
              ) : (
                <span className="text-sm text-muted">By {assignment.createdBy?.name ?? 'a former teacher'}</span>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function DeleteDialog({ assignment, onClose, onDeleted }) {
  const remove = useDeleteAssignment()
  const { total } = assignment.submissions
  const loss = total > 0 ? ` This also deletes ${total} student submission${total === 1 ? '' : 's'}.` : ''
  return (
    <ConfirmDialog
      title="Delete assignment?"
      message={`“${assignment.title}” will be removed for everyone.${loss} This cannot be undone.`}
      confirmLabel="Delete assignment"
      loading={remove.isPending}
      onClose={onClose}
      onConfirm={() =>
        remove.mutate(assignment._id, {
          onSuccess: ({ message }) => {
            toast.success(message)
            onDeleted()
          },
          onError: (error) => toast.error(error.message),
        })
      }
    />
  )
}

export default function TeacherDashboardPage() {
  const filters = useAssignmentFilters()
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  // Changing the key gives the form fresh values after each save, edit or cancel.
  const [formKey, setFormKey] = useState(0)

  const openForm = (assignment) => {
    setEditing(assignment)
    setFormKey((key) => key + 1)
  }

  return (
    <>
      <h1 className="mb-8 text-3xl font-bold text-primary sm:text-4xl">Teacher Dashboard</h1>
      <AssignmentForm key={formKey} assignment={editing} onDone={() => openForm(null)} />
      <Card>
        <h2 className="mb-4 text-2xl font-semibold">All Assignments</h2>
        <AssignmentFilters filters={filters} showOwner />
        <AssignmentList filters={filters} emptyText="Use the form above to add the first one.">
          {(assignments) => <AssignmentTable assignments={assignments} onEdit={openForm} onDelete={setDeleting} />}
        </AssignmentList>
      </Card>
      {deleting && (
        <DeleteDialog
          assignment={deleting}
          onClose={() => setDeleting(null)}
          onDeleted={() => {
            if (editing?._id === deleting._id) openForm(null)
            setDeleting(null)
          }}
        />
      )}
    </>
  )
}
