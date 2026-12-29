import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'

export default function AuthPage({ mode }) {
  const isLogin = mode === 'login'
  const { login, register } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [role, setRole] = useState(() => searchParams.get('role') === 'provider' ? 'provider' : 'student')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')
    const form = new FormData(e.currentTarget)
    try {
      if (isLogin) {
        await login(form.get('email'), form.get('password'))
      } else {
        const result = await register({ full_name: form.get('name'), email: form.get('email'), mobile: form.get('mobile'), password: form.get('password'), confirm_password: form.get('confirm'), role })
        if (!result.access) {
          setMessage(result.message)
          return
        }
      }
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.detail || err.response?.data?.password?.[0] || 'Please check your details and try again.')
    } finally { setLoading(false) }
  }

  return (
    <div className="auth-page"><aside className="auth-aside"><Link className="brand light" to="/">TiffinTrack</Link><h1>A little planning.<br />A lot of peace<br />of mind.</h1><p>Good meals are one less thing to worry about.<br />Your subscription, skips and bills — together.</p><div className="routine"><small>YOUR TIFFIN ROUTINE, SORTED</small><span>✓ &nbsp;A weekly menu you can count on</span><span>✓ &nbsp;Flexible skips before the cutoff</span><span>✓ &nbsp;Monthly bills with nothing hidden</span></div><small>For students & independent tiffin providers.</small></aside>
      <main className="auth-form-wrap"><Link className="back" to="/">← &nbsp;Back to home</Link><form className="auth-form" onSubmit={submit}><h2>{isLogin ? 'Welcome back.' : 'Start your better meal routine.'}</h2><p>{isLogin ? 'Your next meal is already one step closer.' : 'Create an account to make everyday meals easier.'}</p>{isLogin ? null : <><label>I am a</label><div className="role-toggle"><button type="button" className={role === 'student' ? 'selected' : ''} onClick={() => setRole('student')}>Student</button><button type="button" className={role === 'provider' ? 'selected' : ''} onClick={() => setRole('provider')}>Provider</button></div></>}<label>{isLogin ? 'Email address' : 'Full name'}</label>{isLogin ? <input name="email" type="email" placeholder="Email address" required /> : <input name="name" placeholder="Full name" required />}{!isLogin && <><label>Email address</label><input name="email" type="email" placeholder="name@example.com" required /><label>Mobile number</label><input name="mobile" inputMode="numeric" pattern="[0-9]{10}" placeholder="10 digit mobile number" required /></>}<label>Password</label><input name="password" type="password" placeholder={isLogin ? 'Password' : 'Create a strong password'} required />{!isLogin && <input name="confirm" type="password" placeholder="Confirm password" required />} {error && <div className="form-error">{error}</div>}{message && <div className="success-message">{message} <Link to="/login">Log in after approval</Link></div>}<button className="btn auth-submit" disabled={loading}>{loading ? 'Please wait...' : isLogin ? 'Log in to workspace →' : 'Create account →'}</button><p className="switch">{isLogin ? 'New to TiffinTrack?' : 'Already have an account?'} <Link to={isLogin ? '/register' : '/login'}>{isLogin ? 'Create an account' : 'Log in'}</Link></p></form></main>
    </div>
  )
}
