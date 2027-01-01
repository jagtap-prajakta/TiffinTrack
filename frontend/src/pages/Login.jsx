
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './Login.css'

function Login() {

  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  function handleSubmit(event) {
    event.preventDefault()

    // Get all registered users
    const users = JSON.parse(localStorage.getItem('users')) || []

    // Find the user with matching email and password
    const loggedInUser = users.find(
      user => user.email === email && user.password === password
    )

    // Check login credentials
    if (!loggedInUser) {
      alert('Invalid email or password!')
      return
    }

    // Save the currently logged-in user
    localStorage.setItem('currentUser', JSON.stringify(loggedInUser))

    alert('Login successful!')

    // Redirect according to user role
    if (loggedInUser.role === 'Student') {
      navigate('/student-dashboard')
    } else if (loggedInUser.role === 'Provider') {
      navigate('/provider-dashboard')
    }
  }

  return (
    <div className="auth-page">

      <div className="auth-card">

        <h1>TiffinTrack</h1>
        <h2>Welcome Back!</h2>
        <p className="auth-subtitle">
          Login to manage your meals.
        </p>

        <form onSubmit={handleSubmit}>

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />

          <button type="submit" className="auth-button">
            Login
          </button>

        </form>

        <p className="auth-switch">
          Don't have an account? <Link to="/register">Register</Link>
        </p>

        <Link to="/" className="back-home">
          ← Back to Home
        </Link>

      </div>

    </div>
  )
}

export default Login
