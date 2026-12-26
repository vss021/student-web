import { http } from '../../../lib/http.js'

export const listAssignments = (params) => http.get('/assignments', { params })
export const listSubjects = () => http.get('/assignments/subjects')
export const getAssignment = (id) => http.get(`/assignments/${id}`)
export const createAssignment = (body) => http.post('/assignments', body)
export const updateAssignment = (id, body) => http.put(`/assignments/${id}`, body)
export const deleteAssignment = (id) => http.delete(`/assignments/${id}`)
export const submitWork = (id, body) => http.put(`/assignments/${id}/submission`, body)
export const listSubmissions = (id, params) => http.get(`/assignments/${id}/submissions`, { params })
export const reviewSubmission = (id, body) => http.patch(`/submissions/${id}/review`, body)
