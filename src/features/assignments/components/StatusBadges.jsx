import { Badge } from '../../../components/ui/Badge.jsx'

const DEADLINE = {
  overdue: ['danger', 'Overdue'],
  'due-soon': ['warning', 'Due soon'],
  upcoming: ['info', 'Upcoming'],
}

/** For teachers: only the deadline matters. */
export function DeadlineBadge({ status }) {
  const [tone, text] = DEADLINE[status] ?? ['neutral', 'No deadline']
  return <Badge tone={tone}>{text}</Badge>
}

/** For students: finished work is no longer "overdue". */
export function WorkBadge({ assignment }) {
  const { mySubmission, status } = assignment
  if (!mySubmission) return <DeadlineBadge status={status} />
  if (mySubmission.reviewedAt) return <Badge tone="success">Marked: {mySubmission.marks}/100</Badge>
  return mySubmission.isLate ? <Badge tone="warning">Submitted late</Badge> : <Badge tone="success">Submitted</Badge>
}
