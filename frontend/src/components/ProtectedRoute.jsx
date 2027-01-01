
import { Navigate } from 'react-router-dom'

function ProtectedRoute({ children, allowedRole }) {
  const accessToken = localStorage.getItem('accessToken')
  const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null')

  // Redirect to login if token or user details are missing
  if (!accessToken || !currentUser) {
    return <Navigate to="/login" replace />
  }

  // Check whether the logged-in user has the correct role
  if (currentUser.role !== allowedRole) {
    return <Navigate to="/login" replace />
  }

  return children
}

export default ProtectedRoute
