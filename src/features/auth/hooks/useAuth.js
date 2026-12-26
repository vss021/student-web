import { useMutation } from '@tanstack/react-query'
import { useSetSession } from '../../../services/session.js'
import { login, signup } from '../api/authApi.js'

/* On success the session changes and the <VisitorOnly> guard moves the user on. */
function useAuthMutation(mutationFn) {
  const setSession = useSetSession()
  return useMutation({ mutationFn, onSuccess: ({ data }) => setSession(data) })
}

export const useLogin = () => useAuthMutation((body) => login(body))
export const useSignup = () => useAuthMutation((body) => signup(body))
