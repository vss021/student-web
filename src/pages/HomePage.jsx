import { Link } from 'react-router-dom'
import { buttonStyles } from '../components/ui/buttonStyles.js'
import { homePathFor, useSession } from '../services/session.js'

export default function HomePage() {
  const { data: user } = useSession()
  return (
    <div className="flex flex-col items-center py-12 text-center sm:py-24">
      <h1 className="mb-6 text-4xl font-bold text-primary sm:text-5xl">
        <span aria-hidden="true">📘</span> Assignment Management Portal
      </h1>
      <p className="mb-8 max-w-xl text-lg text-muted">
        Seamless collaboration between Students and Teachers. Submit assignments, review tasks, and track
        progress, all in one place.
      </p>
      <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
        {user ? (
          <Link to={homePathFor(user)} className={buttonStyles('primary', 'px-6 shadow-md')}>
            Go to your dashboard
          </Link>
        ) : (
          <>
            <Link to="/login" className={buttonStyles('primary', 'px-6 shadow-md')}>
              Login
            </Link>
            <Link to="/signup" className={buttonStyles('success', 'px-6 shadow-md')}>
              Create Account
            </Link>
          </>
        )}
      </div>
    </div>
  )
}
