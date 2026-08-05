import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQuery } from './baseQuery'

/**
 * Root RTK Query API. Feature slices inject their endpoints with
 * `baseApi.injectEndpoints(...)` so each feature owns its own file.
 */
export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery,
  tagTypes: ['Conversation', 'Message', 'Order', 'Customer', 'Product', 'Merchant'],
  endpoints: () => ({}),
})

