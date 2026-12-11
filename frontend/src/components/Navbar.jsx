
import { useNavigate } from 'react-router-dom'

// Navigation bar of TiffinTrack
function Navbar() {

  const navigate = useNavigate()

  // Navigate to Login page
  function handleLogin() {
    navigate('/login')
  }

  // Navigate to Registration page
  function handleRegister() {
    navigate('/register')
  }

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm">
      <div className="container">

        <a className="navbar-brand fw-bold" href="#home">
          <span className="brand-icon">🍱</span> TiffinTrack
        </a>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarMenu"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarMenu">
          <ul className="navbar-nav ms-auto align-items-lg-center">

            <li className="nav-item">
              <a className="nav-link" href="#home">Home</a>
            </li>

            <li className="nav-item">
              <a className="nav-link" href="#features">Features</a>
            </li>

            <li className="nav-item">
              <a className="nav-link" href="#how-it-works">How It Works</a>
            </li>

            <li className="nav-item ms-lg-3">
              <button className="btn login-btn" onClick={handleLogin}>
                Login
              </button>
            </li>

            <li className="nav-item ms-lg-2">
              <button className="btn register-btn" onClick={handleRegister}>
                Register
              </button>
            </li>

          </ul>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
