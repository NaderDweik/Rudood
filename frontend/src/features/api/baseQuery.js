import { fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { getAccessToken } from '../auth/authSession'

// Talks to the backend via the Vite proxy (`/api` → localhost:3000).
export const baseQuery = fetchBaseQuery({
  baseUrl: '/api',
  prepareHeaders: (headers) => {
    const token = getAccessToken()
    if (token) headers.set('Authorization', `Bearer ${token}`)
    return headers
  },
})
