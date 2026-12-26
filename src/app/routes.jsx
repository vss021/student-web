import { lazy } from 'react'
import { AppLayout } from '../components/AppLayout.jsx'
import { RequireRole, VisitorOnly } from '../components/RequireRole.jsx'
import { RouteErrorBoundary } from '../components/RouteErrorBoundary.jsx'

const page = (load) => {
  const Page = lazy(load)
  return { element: <Page />, errorElement: <RouteErrorBoundary /> }
}

export const routes = [
  {
    element: <AppLayout />,
    errorElement: <RouteErrorBoundary />,
    children: [
      { path: '/', ...page(() => import('../pages/HomePage.jsx')) },
      {
        element: <VisitorOnly />,
        children: [
          { path: '/login', ...page(() => import('../features/auth/pages/LoginPage.jsx')) },
          { path: '/signup', ...page(() => import('../features/auth/pages/SignupPage.jsx')) },
        ],
      },
      {
        element: <RequireRole role="student" />,
        children: [{ path: '/student', ...page(() => import('../features/assignments/pages/StudentPage.jsx')) }],
      },
      {
        element: <RequireRole role="teacher" />,
        children: [
          { path: '/teacher', ...page(() => import('../features/assignments/pages/TeacherDashboardPage.jsx')) },
          {
            path: '/teacher/assignments/:id/submissions',
            ...page(() => import('../features/assignments/pages/SubmissionsPage.jsx')),
          },
        ],
      },
      { path: '*', ...page(() => import('../pages/NotFoundPage.jsx')) },
    ],
  },
]
