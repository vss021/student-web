import { useQuery, useQueryClient } from '@tanstack/react-query'
import { http } from '../lib/http.js'
import { SESSION_KEY } from './queryClient.js'

/** The signed-in user, or null for a visitor. */
export const fetchSession = () =>
  http.get('/auth/me').then(
    (body) => body.data,
    (error) => {
      if (error.status === 401) return null
      throw error
    },
  )

export const useSession = () =>
  useQuery({ queryKey: SESSION_KEY, queryFn: () => fetchSession(), staleTime: 5 * 60_000 })

/** Switches user and drops everything cached for the previous one. */
export function useSetSession() {
  const client = useQueryClient()
  return (user) => {
    client.setQueryData(SESSION_KEY, user)
    client.removeQueries({ predicate: (query) => query.queryKey[0] !== SESSION_KEY[0] })
  }
}

export const homePathFor = (user) => (user.role === 'teacher' ? '/teacher' : '/student')
