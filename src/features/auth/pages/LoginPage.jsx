import { Link, useLocation } from 'react-router-dom'
import { Button } from '../../../components/ui/Button.jsx'
import { Card } from '../../../components/ui/Card.jsx'
import { Field } from '../../../components/ui/Field.jsx'
import { FormError } from '../../../components/ui/states.jsx'
import { requireFields, useForm } from '../../../lib/useForm.js'
import { useLogin } from '../hooks/useAuth.js'

export default function LoginPage() {
  const login = useLogin()
  const { state } = useLocation()
  const { field, formError, handleSubmit } = useForm({
    initial: { email: '', password: '' },
    validate: (values) => requireFields(values, { email: 'Email', password: 'Password' }),
    submit: login.mutateAsync,
  })

  return (
    <Card className="mx-auto max-w-md sm:mt-8">
      <h1 className="mb-6 text-center text-2xl font-bold text-primary">Log In</h1>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormError>{formError}</FormError>
        <Field label="Email" type="email" autoComplete="email" required {...field('email')} />
        <Field label="Password" type="password" autoComplete="current-password" required {...field('password')} />
        <Button type="submit" loading={login.isPending} className="w-full">
          Log In
        </Button>
      </form>
      <p className="mt-4 text-center text-sm text-muted">
        Don&apos;t have an account?{' '}
        <Link to="/signup" state={state} className="font-medium text-primary underline">
          Sign up
        </Link>
      </p>
    </Card>
  )
}
