import { useEffect } from 'react'
import { useRouteError } from 'react-router-dom'
import { Button } from './ui/Button.jsx'

export function RouteErrorBoundary() {
  const error = useRouteError()
  useEffect(() => console.error(error), [error])
  return (
    <div role="alert" className="mx-auto max-w-md px-4 py-16 text-center">
      <h1 className="mb-2 text-2xl font-bold">This page could not be shown</h1>
      <p className="mb-6 text-muted">Something went wrong, or a new version was released. Reloading usually helps.</p>
      <Button onClick={() => window.location.reload()}>Reload page</Button>
    </div>
  )
}
