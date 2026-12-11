
import { useNavigate } from 'react-router-dom'

function LogoutButton() {

  const navigate = useNavigate()

  function handleLogout() {

    // Remove the currently logged-in user
    localStorage.removeItem('currentUser')

    alert('You have been logged out successfully!')

    // Redirect to login page
    navigate('/login')
  }

  return (
    <button onClick={handleLogout} className="logout-button">
      Logout
    </button>
  )
}

export default LogoutButton
