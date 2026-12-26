import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'

export const SESSION_KEY = ['session']

export function createQueryClient(options) {
  // An expired session anywhere signs the app out; the route guards then show the login page.
  const onError = (error) => {
    if (error.status === 401) client.setQueryData(SESSION_KEY, null)
  }
  const client = new QueryClient({
    queryCache: new QueryCache({ onError }),
    mutationCache: new MutationCache({ onError }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        // Retry only what can succeed on a second try: network failures and server errors.
        retry: (count, error) => count < 2 && (!error.status || error.status >= 500),
        ...options?.queries,
      },
    },
  })
  return client
}
