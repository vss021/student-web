const apiUrl = (import.meta.env.VITE_API_URL ?? '').trim().replace(/\/+$/, '')

/** Empty VITE_API_URL means the API is served from this origin under /api. */
export const API_BASE_URL = `${apiUrl}/api`
