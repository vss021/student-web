import { Link } from 'react-router-dom'
import { buttonStyles } from '../components/ui/buttonStyles.js'

export default function NotFoundPage() {
  return (
    <div className="py-16 text-center">
      <h1 className="mb-2 text-3xl font-bold">Page not found</h1>
      <p className="mb-6 text-muted">The address may be wrong, or the page may have moved.</p>
      <Link to="/" className={buttonStyles()}>
        Go to the home page
      </Link>
    </div>
  )
}
