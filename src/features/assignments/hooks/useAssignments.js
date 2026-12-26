import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as api from '../api/assignmentsApi.js'

/* Everything lives under one prefix: a change to one part (say, a mark) affects lists,
   details and counts, so mutations refresh the whole prefix. */
const KEY = ['assignments']

export const useAssignments = (filters) =>
  useQuery({
    queryKey: [...KEY, 'list', filters],
    queryFn: () => api.listAssignments(filters),
    placeholderData: keepPreviousData,
  })

export const useSubjects = () =>
  useQuery({ queryKey: [...KEY, 'subjects'], queryFn: () => api.listSubjects(), select: (body) => body.data })

export const useAssignment = (id) =>
  useQuery({ queryKey: [...KEY, 'detail', id], queryFn: () => api.getAssignment(id), select: (body) => body.data })

export const useSubmissions = (id, params) =>
  useQuery({
    queryKey: [...KEY, 'submissions', id, params],
    queryFn: () => api.listSubmissions(id, params),
    placeholderData: keepPreviousData,
  })

function useAssignmentMutation(mutationFn, { refreshOnError = false } = {}) {
  const client = useQueryClient()
  const refresh = () => client.invalidateQueries({ queryKey: KEY })
  return useMutation({ mutationFn, onSuccess: refresh, onError: refreshOnError ? refresh : undefined })
}

export const useSaveAssignment = () =>
  useAssignmentMutation(({ id, ...body }) => (id ? api.updateAssignment(id, body) : api.createAssignment(body)))
export const useDeleteAssignment = () => useAssignmentMutation((id) => api.deleteAssignment(id))
// These two fail when the other side acted first, so a failure also needs fresh data.
export const useSubmitWork = (id) =>
  useAssignmentMutation((body) => api.submitWork(id, body), { refreshOnError: true })
export const useReviewSubmission = () =>
  useAssignmentMutation(({ id, ...body }) => api.reviewSubmission(id, body), { refreshOnError: true })
