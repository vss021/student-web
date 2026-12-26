import { toast } from 'sonner'
import { Button } from '../../../components/ui/Button.jsx'
import { Field } from '../../../components/ui/Field.jsx'
import { FormError } from '../../../components/ui/states.jsx'
import { useForm } from '../../../lib/useForm.js'
import { useSubmitWork } from '../hooks/useAssignments.js'

const validate = ({ text, link }) => {
  if (!text.trim() && !link.trim()) return { text: 'Write an answer or add a link' }
  if (link.trim() && !/^https?:\/\//i.test(link.trim())) {
    return { link: 'Enter a full link starting with http:// or https://' }
  }
  return {}
}

export function SubmissionForm({ assignment, onDone }) {
  const { _id, mySubmission, status } = assignment
  const submit = useSubmitWork(_id)
  const { field, formError, handleSubmit } = useForm({
    initial: { text: mySubmission?.text ?? '', link: mySubmission?.link ?? '' },
    validate,
    submit: async (values) => {
      try {
        const { message } = await submit.mutateAsync(values)
        toast.success(message)
        onDone()
      } catch (error) {
        // Already marked: the refreshed dialog replaces this form, so the reason goes in a toast.
        if (error.status !== 409) throw error
        toast.error(error.message)
      }
    },
  })

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {status === 'overdue' && (
        <p className="rounded-lg bg-warning-soft px-3 py-2 text-warning">
          The deadline has passed. You can still submit, but it will be marked as late.
        </p>
      )}
      <Field as="textarea" label="Your answer" rows={5} maxLength={20000} {...field('text')} />
      <Field
        label="Link to your work"
        type="url"
        maxLength={2000}
        hint="For example a shared document. Make sure your teacher can open it."
        {...field('link')}
      />
      <FormError>{formError}</FormError>
      <Button type="submit" loading={submit.isPending} className="w-full">
        {mySubmission ? 'Replace submission' : 'Submit work'}
      </Button>
    </form>
  )
}
