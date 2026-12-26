import { Link, useLocation } from 'react-router-dom'
import { Button } from '../../../components/ui/Button.jsx'
import { Card } from '../../../components/ui/Card.jsx'
import { Field } from '../../../components/ui/Field.jsx'
import { FormError } from '../../../components/ui/states.jsx'
import { requireFields, useForm } from '../../../lib/useForm.js'
import { useSignup } from '../hooks/useAuth.js'

const MIN_PASSWORD = 8

const validate = (values) => {
  const errors = requireFields(values, { name: 'Name', email: 'Email', password: 'Password' })
  if (!errors.password && values.password.length < MIN_PASSWORD) {
    errors.password = `Password must be at least ${MIN_PASSWORD} characters`
  }
  return errors
}

export default function SignupPage() {
  const signup = useSignup()
  const { state } = useLocation()
  const { field, formError, handleSubmit } = useForm({
    initial: { name: '', email: '', password: '', teacherCode: '' },
    validate,
    submit: ({ teacherCode, ...account }) =>
      signup.mutateAsync(teacherCode.trim() ? { ...account, teacherCode } : account),
  })

  return (
    <Card className="mx-auto max-w-md sm:mt-8">
      <h1 className="mb-6 text-center text-2xl font-bold text-primary">Create an Account</h1>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormError>{formError}</FormError>
        <Field label="Name" autoComplete="name" maxLength={80} required {...field('name')} />
        <Field label="Email" type="email" autoComplete="email" required {...field('email')} />
        <Field
          label="Password"
          type="password"
          autoComplete="new-password"
          hint={`At least ${MIN_PASSWORD} characters`}
          required
          {...field('password')}
        />
        <Field
          label="Teacher invite code (optional)"
          autoComplete="off"
          hint="Teachers: enter the code from your school. Students: leave this empty."
          {...field('teacherCode')}
        />
        <Button type="submit" loading={signup.isPending} className="w-full">
          Sign Up
        </Button>
      </form>
      <p className="mt-4 text-center text-sm text-muted">
        Already have an account?{' '}
        <Link to="/login" state={state} className="font-medium text-primary underline">
          Log in
        </Link>
      </p>
    </Card>
  )
}
