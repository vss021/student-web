import { useState } from 'react'
import { Card } from '../../../components/ui/Card.jsx'
import { formatDeadline } from '../../../lib/date.js'
import { AssignmentDialog } from '../components/AssignmentDialog.jsx'
import { AssignmentFilters } from '../components/AssignmentFilters.jsx'
import { AssignmentList } from '../components/AssignmentList.jsx'
import { WorkBadge } from '../components/StatusBadges.jsx'
import { useAssignmentFilters } from '../hooks/useAssignmentFilters.js'

function AssignmentTable({ assignments, onOpen }) {
  return (
    <table className="w-full border-collapse text-left">
      <caption className="sr-only">Your assignments</caption>
      <thead className="border-b border-border">
        <tr>
          <th scope="col" className="p-2">Title</th>
          <th scope="col" className="hidden p-2 md:table-cell">Subject</th>
          <th scope="col" className="hidden p-2 md:table-cell">Created By</th>
          <th scope="col" className="hidden p-2 sm:table-cell">Due Date</th>
          <th scope="col" className="p-2">Status</th>
        </tr>
      </thead>
      <tbody>
        {assignments.map((assignment) => (
          <tr
            key={assignment._id}
            className="relative border-b border-border transition-colors duration-150 hover:bg-surface-hover"
          >
            <td className="break-words p-2 [overflow-wrap:anywhere]">
              {/* The button covers the whole row, so the row is clickable and keyboard reachable. */}
              <button
                type="button"
                onClick={() => onOpen(assignment._id)}
                className="min-h-11 text-left font-medium text-primary after:absolute after:inset-0"
              >
                {assignment.title}
              </button>
              <p className="text-sm text-muted md:hidden">
                {assignment.subject}
                <span className="sm:hidden"> · due {formatDeadline(assignment.deadline)}</span>
              </p>
            </td>
            <td className="hidden p-2 md:table-cell">{assignment.subject || 'N/A'}</td>
            <td className="hidden p-2 md:table-cell">{assignment.createdBy?.name ?? 'N/A'}</td>
            <td className="hidden whitespace-nowrap p-2 sm:table-cell">{formatDeadline(assignment.deadline)}</td>
            <td className="p-2">
              <WorkBadge assignment={assignment} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default function StudentPage() {
  const filters = useAssignmentFilters()
  const [openId, setOpenId] = useState(null)
  return (
    <>
      <h1 className="mb-6 text-center text-3xl font-bold text-primary">Student Dashboard</h1>
      <Card>
        <h2 className="mb-4 text-xl font-semibold">Your Assignments</h2>
        <AssignmentFilters filters={filters} />
        <AssignmentList filters={filters} emptyText="New assignments appear here when a teacher adds them.">
          {(assignments) => <AssignmentTable assignments={assignments} onOpen={setOpenId} />}
        </AssignmentList>
      </Card>
      {openId && <AssignmentDialog id={openId} onClose={() => setOpenId(null)} />}
    </>
  )
}
