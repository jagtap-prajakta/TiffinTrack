
import { Navigate } from 'react-router-dom'

function ProtectedRoute({ children, allowedRole }) {

  // Get the currently logged-in user
  const currentUser = JSON.parse(localStorage.getItem('currentUser'))

  // Redirect to login if nobody is logged in
  if (!currentUser) {
    return <Navigate to="/login" replace />
  }

  // Check whether the user has the correct role
  if (currentUser.role !== allowedRole) {
    return <Navigate to="/" replace />
  }

  // Allow access if login and role are valid
  return children
}

export default ProtectedRoute
