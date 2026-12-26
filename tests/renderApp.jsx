import { QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RouterProvider, createMemoryRouter } from 'react-router-dom'
import { Toaster } from 'sonner'
import { vi } from 'vitest'
import { routes } from '../src/app/routes.jsx'
import { ApiError, http } from '../src/lib/http.js'
import { createQueryClient } from '../src/services/queryClient.js'

export const student = { _id: 's1', name: 'Sam', email: 'sam@example.com', role: 'student' }
export const teacher = { _id: 't1', name: 'Tina', email: 'tina@example.com', role: 'teacher' }

export const essay = {
  _id: 'a1',
  title: 'Essay',
  subject: 'Geography',
  description: 'Write 500 words',
  deadline: '2026-03-01T00:00:00.000Z',
  createdAt: '2026-02-01T10:00:00.000Z',
  createdBy: { _id: 't1', name: 'Tina' },
  status: 'upcoming',
  isOwner: false,
  mySubmission: null,
}

export const page = (data, meta) => ({ data, meta: { page: 1, limit: 10, total: data.length, totalPages: 1, ...meta } })

/**
 * Runs the real app against a fake server: `api` maps "METHOD /path" to a body, an ApiError
 * to reject with, or a function of (body or params). Every unlisted request fails the test.
 */
export function renderApp(route, api) {
  const calls = []
  const respond = (method) => async (path, second) => {
    const input = method === 'GET' ? second?.params : second
    const key = `${method} ${path}`
    calls.push({ key, input })
    if (!(key in api)) throw new Error(`Unexpected request: ${key}`)
    const result = typeof api[key] === 'function' ? api[key](input) : api[key]
    if (result instanceof ApiError) throw result
    return result
  }
  for (const method of ['get', 'post', 'put', 'patch', 'delete']) {
    vi.spyOn(http, method).mockImplementation(respond(method.toUpperCase()))
  }

  const router = createMemoryRouter(routes, { initialEntries: [route] })
  render(
    <QueryClientProvider client={createQueryClient({ queries: { retry: false } })}>
      <RouterProvider router={router} />
      <Toaster />
    </QueryClientProvider>,
  )
  return {
    user: userEvent.setup(),
    router,
    inputs: (key) => calls.filter((call) => call.key === key).map((call) => call.input),
  }
}

export const signedOut = new ApiError('Please log in', { status: 401 })
