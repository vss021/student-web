import axios from 'axios'
import { API_BASE_URL } from '../config/env.js'

export class ApiError extends Error {
  constructor(message, { status = 0, code, fieldErrors = {} } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.fieldErrors = fieldErrors
  }
}

export const http = axios.create({ baseURL: API_BASE_URL, withCredentials: true, timeout: 60_000 })

http.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (axios.isCancel(error)) throw error
    if (!error.response) {
      throw new ApiError('Could not reach the server. Check your connection and try again.')
    }
    const { status, data } = error.response
    throw new ApiError(data?.message ?? 'Something went wrong. Please try again.', {
      status,
      code: data?.code,
      fieldErrors: data?.fieldErrors,
    })
  },
)
