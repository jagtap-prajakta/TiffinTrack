
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiRequest } from '../services/api'
import './Login.css'
import Logo from '../components/Logo'

function Login() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    try {
      setLoading(true)

      const tokens = await apiRequest('/login/', 'POST', {
        email,
        password
      })

      localStorage.setItem('accessToken', tokens.access)
      localStorage.setItem('refreshToken', tokens.refresh)

      const user = await apiRequest('/me/', 'GET', null, tokens.access)

      localStorage.setItem('currentUser', JSON.stringify(user))

      if (user.role === 'Student') {
        navigate('/student-dashboard')
      } else if (user.role === 'Provider') {
        navigate('/provider-dashboard')
      } else if (user.role === 'Admin') {
        navigate('/admin-dashboard')
      } else {
        throw new Error('Invalid user role.')
      }

    } catch (err) {
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
      localStorage.removeItem('currentUser')
      setError(err.message || 'Invalid email or password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">

      <section className="auth-brand-panel">
        <Logo/>
        <div className="auth-brand-content">
          <span className="auth-eyebrow">SMART TIFFIN MANAGEMENT</span>
          <h1>Good to see you again!</h1>
          <p>
            Your meals, menus and payments — all organised in one place.
            Log in and stay on top of your daily meal routine.
          </p>

          <div className="auth-brand-points">
            <p>✓ Manage your daily meals</p>
            <p>✓ Check menus and meal plans</p>
            <p>✓ Track your bills and payments</p>
          </div>
        </div>

        <p className="auth-brand-footer">
          Smart Tiffin Meal Plan and Billing System
        </p>
      </section>

      <section className="auth-form-panel">
        <div className="auth-form-container">

          <Link to="/" className="auth-back-link">← Back to Home</Link><br></br>

          <span className="auth-form-eyebrow">WELCOME BACK</span>
          <h2>Login to your account</h2>
          <p className="auth-subtitle">
            Enter your details to continue to TiffinTrack.
          </p>

          <form onSubmit={handleSubmit}>
            <label htmlFor="login-email">Email Address</label>
            <input
              id="login-email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={event => setEmail(event.target.value)}
              required
            />

            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={event => setPassword(event.target.value)}
              required
            />

            {error && <p className="auth-error">{error}</p>}

            <button
              type="submit"
              className="auth-button"
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Login to Account →'}
            </button>
          </form>

          <p className="auth-switch">
            Don't have an account? <Link to="/register">Create account</Link>
          </p>

        </div>
      </section>

    </div>
  )
}

export default Login
