import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { homePathFor, useSession } from '../services/session.js'
import { QueryBoundary } from './ui/states.jsx'

/** Shows child routes to signed-in users with `role`. The server enforces the same rule. */
export function RequireRole({ role }) {
  const session = useSession()
  const location = useLocation()
  return (
    <QueryBoundary query={session}>
      {(user) => {
        if (!user) return <Navigate to="/login" replace state={{ from: location }} />
        if (user.role !== role) return <Navigate to={homePathFor(user)} replace />
        return <Outlet />
      }}
    </QueryBoundary>
  )
}

/** Login and sign-up make no sense once signed in. */
export function VisitorOnly() {
  const { data: user } = useSession()
  const { state } = useLocation()
  if (!user) return <Outlet />
  return <Navigate to={state?.from ?? homePathFor(user)} replace />
}
