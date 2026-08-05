import { Navigate } from 'react-router-dom'
import { LoadingState } from '../patterns/LoadingState'
import { useAuth } from '../../features/auth/authContext'

export default function ProtectedRoute({ children }) {
  const { authenticated, loading } = useAuth()

  if (loading) {
    return <LoadingState className="min-h-screen" />
  }

  if (!authenticated) {
    return <Navigate to="/login" replace />
  }

  return children
}
