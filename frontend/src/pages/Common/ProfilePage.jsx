import { useEffect, useState } from 'react'
import api from '../../services/api'
import AsyncState from '../../components/AsyncState'
import { useAuth } from '../../context/useAuth'
import { getErrorMessage } from '../../utils/errors'

export default function ProfilePage() {
  const { user, setUser } = useAuth()
  const [form, setForm] = useState({ full_name: '', mobile: '' })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    api.get('/auth/me/')
      .then(({ data }) => setForm({ full_name: data.full_name, mobile: data.mobile || '' }))
      .catch(() => setError('Could not load your profile.'))
      .finally(() => setLoading(false))
  }, [])

  async function saveProfile(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')
    try {
      const { data } = await api.patch('/auth/me/', form)
      setForm({ full_name: data.full_name, mobile: data.mobile || '' })
      setUser?.(data)
      setMessage('Profile updated.')
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Could not update your profile.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="content">
      <div className="page-heading"><h1>Your profile</h1><p>Update your account details.</p></div>
      {message && <p className="success-message">{message}</p>}
      <AsyncState loading={loading} error={error}>
        <form className="panel profile-form" onSubmit={saveProfile}>
          <label>Full name<input value={form.full_name} onChange={event => setForm(current => ({ ...current, full_name: event.target.value }))} required /></label>
          <label>Email address<input value={user?.email || ''} disabled /></label>
          <label>Mobile number<input value={form.mobile} inputMode="numeric" pattern="[0-9]{10}" onChange={event => setForm(current => ({ ...current, mobile: event.target.value }))} required /></label>
          <button className="btn" disabled={saving}>{saving ? 'Saving...' : 'Save profile'}</button>
        </form>
      </AsyncState>
    </div>
  )
}
