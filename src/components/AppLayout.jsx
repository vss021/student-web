import { Suspense } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Link, Outlet, ScrollRestoration, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { http } from '../lib/http.js'
import { useSession, useSetSession } from '../services/session.js'
import { ThemeToggle } from './ThemeToggle.jsx'
import { Button } from './ui/Button.jsx'
import { Skeleton } from './ui/states.jsx'

function AccountMenu() {
  const { data: user } = useSession()
  const setSession = useSetSession()
  const navigate = useNavigate()
  const logout = useMutation({
    mutationFn: () => http.post('/auth/logout'),
    onSuccess: async () => {
      // Leave the guarded page first, so its guard does not record it as "return here".
      await navigate('/', { flushSync: true })
      setSession(null)
    },
    onError: (error) => toast.error(error.message),
  })

  if (!user) return null
  return (
    <>
      <span className="hidden min-w-0 truncate text-sm text-muted sm:block" title={user.name}>
        {user.name} ({user.role})
      </span>
      <Button variant="outline" loading={logout.isPending} onClick={() => logout.mutate()}>
        Log out
      </Button>
    </>
  )
}

export function AppLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2 sm:px-6">
          <Link to="/" className="mr-auto flex min-h-11 items-center gap-2 text-lg font-bold text-primary">
            <span aria-hidden="true">📘</span> EduAssign
          </Link>
          <AccountMenu />
          <ThemeToggle />
        </div>
      </header>
      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 focus:outline-none sm:px-6 sm:py-8">
        <Suspense fallback={<Skeleton />}>
          <Outlet />
        </Suspense>
      </main>
      <footer className="px-4 py-4 text-center text-sm text-muted">
        © {new Date().getFullYear()} EduAssign. All Rights Reserved.
      </footer>
      <ScrollRestoration />
    </div>
  )
}
