import { useEffect, useRef } from 'react'
import { toast } from 'sonner'
import { Button } from '../../../components/ui/Button.jsx'
import { Card } from '../../../components/ui/Card.jsx'
import { Field } from '../../../components/ui/Field.jsx'
import { FormError } from '../../../components/ui/states.jsx'
import { toDateInput } from '../../../lib/date.js'
import { requireFields, useForm } from '../../../lib/useForm.js'
import { useSaveAssignment } from '../hooks/useAssignments.js'

const LABELS = { title: 'Title', subject: 'Subject', deadline: 'Deadline', description: 'Description' }

/** Creates, or edits `assignment` when given. Give it a new `key` to start over. */
export function AssignmentForm({ assignment, onDone }) {
  const save = useSaveAssignment()
  const headingRef = useRef(null)
  const isEditing = Boolean(assignment)
  const { field, formError, handleSubmit } = useForm({
    initial: {
      title: assignment?.title ?? '',
      subject: assignment?.subject ?? '',
      deadline: toDateInput(assignment?.deadline),
      description: assignment?.description ?? '',
    },
    validate: (values) => requireFields(values, LABELS),
    submit: async (values) => {
      const { message } = await save.mutateAsync({ id: assignment?._id, ...values })
      toast.success(message)
      onDone()
    },
  })

  // The form sits above the table, so bring keyboard and screen-reader users to it.
  useEffect(() => {
    if (isEditing) headingRef.current.focus()
  }, [isEditing])

  return (
    <Card className="mb-8">
      <h2 ref={headingRef} tabIndex={-1} className="mb-6 text-2xl font-semibold focus:outline-none">
        {isEditing ? 'Edit Assignment' : 'Add New Assignment'}
      </h2>
      <form onSubmit={handleSubmit} noValidate>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field label={LABELS.title} maxLength={150} required {...field('title')} />
          <Field label={LABELS.subject} maxLength={80} required {...field('subject')} />
          <Field label={LABELS.deadline} type="date" required {...field('deadline')} />
          <Field
            as="textarea"
            label={LABELS.description}
            rows={4}
            maxLength={5000}
            required
            className="md:col-span-2"
            {...field('description')}
          />
        </div>
        <div className="mt-6 space-y-4">
          <FormError>{formError}</FormError>
          <div className="flex flex-wrap gap-3">
            <Button type="submit" loading={save.isPending}>
              {isEditing ? 'Update Assignment' : 'Add Assignment'}
            </Button>
            {isEditing && (
              <Button variant="outline" onClick={onDone}>
                Cancel
              </Button>
            )}
          </div>
        </div>
      </form>
    </Card>
  )
}
