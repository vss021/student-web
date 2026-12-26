import { toast } from 'sonner'
import { Badge } from '../../../components/ui/Badge.jsx'
import { Button } from '../../../components/ui/Button.jsx'
import { Card } from '../../../components/ui/Card.jsx'
import { Field } from '../../../components/ui/Field.jsx'
import { FormError } from '../../../components/ui/states.jsx'
import { formatDateTime } from '../../../lib/date.js'
import { useForm } from '../../../lib/useForm.js'
import { useReviewSubmission } from '../hooks/useAssignments.js'
import { WorkContent } from './WorkContent.jsx'

const validate = ({ marks }) => {
  const value = Number(marks)
  return marks === '' || Number.isNaN(value) || value < 0 || value > 100
    ? { marks: 'Enter marks from 0 to 100' }
    : {}
}

export function SubmissionCard({ submission }) {
  const review = useReviewSubmission()
  const name = submission.student?.name ?? 'Deleted student'
  const { field, formError, handleSubmit } = useForm({
    initial: { marks: submission.marks?.toString() ?? '', feedback: submission.feedback },
    validate,
    submit: async ({ marks, feedback }) => {
      try {
        await review.mutateAsync({
          id: submission._id,
          marks: Number(marks),
          feedback,
          submittedAt: submission.submittedAt,
        })
        toast.success(`Marks saved for ${name}`)
      } catch (error) {
        // The work changed: the refreshed card replaces this one, so the reason goes in a toast.
        if (error.status !== 409) throw error
        toast.error(error.message)
      }
    },
  })

  return (
    <Card as="article" aria-label={`Work by ${name}`}>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="break-words text-lg font-semibold">{name}</h2>
          <p className="break-words text-sm text-muted">
            {submission.student && `${submission.student.email} · `}
            {formatDateTime(submission.submittedAt)}
          </p>
        </div>
        <div className="flex gap-2">
          {submission.isLate && <Badge tone="warning">Late</Badge>}
          {submission.reviewedAt ? <Badge tone="success">Marked</Badge> : <Badge tone="info">To mark</Badge>}
        </div>
      </div>
      <WorkContent work={submission} />
      <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4 border-t border-border pt-4">
        <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
          <Field
            label="Marks out of 100"
            type="number"
            inputMode="decimal"
            min={0}
            max={100}
            step="any"
            required
            {...field('marks')}
          />
          <Field as="textarea" label="Feedback" rows={2} maxLength={5000} {...field('feedback')} />
        </div>
        <FormError>{formError}</FormError>
        <Button type="submit" loading={review.isPending}>
          {submission.reviewedAt ? 'Update marks' : 'Save marks'}
        </Button>
      </form>
    </Card>
  )
}
