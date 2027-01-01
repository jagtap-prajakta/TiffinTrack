
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiRequest } from '../services/api'
import './Register.css'
import Logo from '../components/Logo'


function Register() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'Student',
    business_name: '',
    address: '',
    area: '',
    description: ''
  })

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target

    setFormData({
      ...formData,
      [name]: value
    })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (formData.password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    const data = {
      first_name: formData.first_name,
      last_name: formData.last_name,
      email: formData.email,
      phone: formData.phone,
      password: formData.password,
      role: formData.role
    }

    if (formData.role === 'Provider') {
      data.business_name = formData.business_name
      data.address = formData.address
      data.area = formData.area
      data.description = formData.description
    }

    try {
      setLoading(true)

      await apiRequest('/register/', 'POST', data)

      alert('Registration successful! Please login.')
      navigate('/login')

    } catch (err) {
      setError(err.message || 'Registration failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">

      <section className="auth-brand-panel">
        <Logo/>
        <div className="auth-brand-content">
          <span className="auth-eyebrow">YOUR MEALS, SIMPLIFIED</span>
          <h1>Make every meal easier to manage.</h1>
          <p>
            Join TiffinTrack to organise meal plans, daily menus,
            meal skips and payments without manual records.
          </p>

          <div className="auth-brand-points">
            <p>✓ One place for your meal information</p>
            <p>✓ Simple meal plan management</p>
            <p>✓ Clear billing and payment records</p>
          </div>
        </div>

        <p className="auth-brand-footer">
          Smart Tiffin Meal Plan and Billing System
        </p>
      </section>

      <section className="auth-form-panel register-form-panel">
        <div className="auth-form-container register-form-container">

          <Link to="/" className="auth-back-link">← Back to Home</Link>

          <span className="auth-form-eyebrow">GET STARTED</span>
          <h2>Create your account</h2>
          <p className="auth-subtitle">
            Enter your details to join TiffinTrack.
          </p>

          <form onSubmit={handleSubmit}>

            <div className="register-name-row">
              <div>
                <label htmlFor="first-name">First Name</label>
                <input
                  id="first-name"
                  type="text"
                  name="first_name"
                  placeholder="First name"
                  value={formData.first_name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label htmlFor="last-name">Last Name</label>
                <input
                  id="last-name"
                  type="text"
                  name="last_name"
                  placeholder="Last name"
                  value={formData.last_name}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <label htmlFor="register-email">Email Address</label>
            <input
              id="register-email"
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <label htmlFor="register-phone">Mobile Number</label>
            <input
              id="register-phone"
              type="tel"
              name="phone"
              placeholder="Enter your mobile number"
              value={formData.phone}
              onChange={handleChange}
              pattern="[0-9]{10,15}"
              title="Enter 10 to 15 digits"
              required
            />

            <label htmlFor="register-password">Password</label>
            <input
              id="register-password"
              type="password"
              name="password"
              placeholder="Minimum 8 characters"
              value={formData.password}
              onChange={handleChange}
              minLength="8"
              required
            />

            <label htmlFor="confirm-password">Confirm Password</label>
            <input
              id="confirm-password"
              type="password"
              name="confirmPassword"
              placeholder="Re-enter your password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />

            <label htmlFor="register-role">Register As</label>
            <select
              id="register-role"
              name="role"
              value={formData.role}
              onChange={handleChange}
            >
              <option value="Student">Student</option>
              <option value="Provider">Tiffin Provider</option>
            </select>

            {formData.role === 'Provider' && (
              <div className="provider-register-fields">
                <h3>Business Information</h3>

                <label htmlFor="business-name">Business Name</label>
                <input
                  id="business-name"
                  type="text"
                  name="business_name"
                  placeholder="Tiffin service name"
                  value={formData.business_name}
                  onChange={handleChange}
                  required
                />

                <label htmlFor="business-address">Business Address</label>
                <input
                  id="business-address"
                  type="text"
                  name="address"
                  placeholder="Enter business address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                />

                <label htmlFor="business-area">Area</label>
                <input
                  id="business-area"
                  type="text"
                  name="area"
                  placeholder="Enter area"
                  value={formData.area}
                  onChange={handleChange}
                  required
                />

                <label htmlFor="business-description">
                  Description (Optional)
                </label>
                <input
                  id="business-description"
                  type="text"
                  name="description"
                  placeholder="Describe your service"
                  value={formData.description}
                  onChange={handleChange}
                />
              </div>
            )}

            {error && <p className="auth-error">{error}</p>}

            <button
              type="submit"
              className="auth-button"
              disabled={loading}
            >
              {loading ? 'Creating account...' : 'Create Account →'}
            </button>

          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Login</Link>
          </p>

        </div>
      </section>

    </div>
  )
}

export default Register
