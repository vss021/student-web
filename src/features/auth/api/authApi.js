import { http } from '../../../lib/http.js'

export const login = (body) => http.post('/auth/login', body)
export const signup = (body) => http.post('/auth/signup', body)
