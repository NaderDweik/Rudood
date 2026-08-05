/**
 * @deprecated Import from `features/api` instead.
 * Kept as a thin re-export so older paths keep working.
 */
export {
  Axios as apiClient,
  callApiUsingFunction,
  refreshSession,
  toApiError,
} from '../features/api/fetchFunction'
