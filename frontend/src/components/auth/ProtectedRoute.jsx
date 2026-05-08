import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { PageLoader } from '../common/LoadingSpinner'

export default function ProtectedRoute({ children }) {
  const { status } = useAuth()
  const location = useLocation()

  // null = still checking session (refreshing token)
  if (status === null) return <PageLoader />

  if (!status) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return children
}
