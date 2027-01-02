
import { useEffect, useState, useCallback } from 'react'
import { apiRequest } from '../services/api'
import Logo from '../components/Logo'
import LogoutButton from '../components/LogoutButton'
import './AdminDashboard.css'

function AdminDashboard() {
  const token = localStorage.getItem('accessToken')

  const [providers, setProviders] = useState([])
  const [loading, setLoading] = useState(true)
  const [actionId, setActionId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [reasons, setReasons] = useState({})


  const loadProviders = useCallback(async () => {
  try {
    const data = await apiRequest(
      '/api/admin/providers/',
      'GET',
      null,
      token
    )

    setProviders(data)
    setError('')
  } catch (err) {
    setError(err.message)
  } finally {
    setLoading(false)
  }
}, [token])

  useEffect(() => {
  let ignore = false

  async function fetchProviders() {
    try {
      const data = await apiRequest(
        '/api/admin/providers/',
        'GET',
        null,
        token
      )

      if (!ignore) {
        setProviders(data)
        setError('')
      }
    } catch (err) {
      if (!ignore) {
        setError(err.message)
      }
    } finally {
      if (!ignore) {
        setLoading(false)
      }
    }
  }

  fetchProviders()

  return () => {
    ignore = true
  }
}, [token])

  async function handleApproval(providerId, status) {
    setError('')
    setSuccess('')

    const reason = reasons[providerId] || ''

    if (status === 'Rejected' && !reason.trim()) {
      setError('Please enter a rejection reason.')
      return
    }

    try {
      setActionId(providerId)

      const data = {
        approval_status: status
      }

      if (status === 'Rejected') {
        data.rejection_reason = reason
      }

      await apiRequest(
        `/api/admin/providers/${providerId}/approval/`,
        'PATCH',
        data,
        token
      )

      setSuccess(`Provider ${status.toLowerCase()} successfully.`)

      await loadProviders()
    } catch (err) {
      setError(err.message)
    } finally {
      setActionId(null)
    }
  }

  const pending = providers.filter(
    provider => provider.approval_status === 'Pending'
  )

  const approved = providers.filter(
    provider => provider.approval_status === 'Approved'
  )

  const rejected = providers.filter(
    provider => provider.approval_status === 'Rejected'
  )

  return (
    <div className="admin-dashboard">

      <aside className="admin-sidebar">
        <Logo />

        <h3>Admin Panel</h3>
        <nav className="admin-sidebar-nav">
            <a href="#admin-overview">Dashboard Overview</a>
            <a href="#provider-applications">Provider Applications</a>
        </nav>
        <LogoutButton />
      </aside>

      <main className="admin-main">

        <div className="admin-header" id="admin-overview">
          <div>
            <h1>Admin Dashboard</h1>
            <p>Review and manage provider registrations.</p>
          </div>

          <button onClick={() => {
            setLoading(true) 
            setError('')
            loadProviders()
            }}>
                Refresh
            </button>
        </div>

        <div className="admin-stats">

          <div className="admin-stat-card">
            <h3>{providers.length}</h3>
            <p>Total Providers</p>
          </div>

          <div className="admin-stat-card">
            <h3>{pending.length}</h3>
            <p>Pending</p>
          </div>

          <div className="admin-stat-card">
            <h3>{approved.length}</h3>
            <p>Approved</p>
          </div>

          <div className="admin-stat-card">
            <h3>{rejected.length}</h3>
            <p>Rejected</p>
          </div>

        </div>

        {error && <p className="admin-error">{error}</p>}
        {success && <p className="admin-success">{success}</p>}

        <section className="admin-provider-section" id="provider-applications">

          <h2>Provider Applications</h2>

          {loading ? (
            <p>Loading providers...</p>
          ) : providers.length === 0 ? (
            <p>No provider applications found.</p>
          ) : (
            providers.map(provider => (

              <div className="admin-provider-card" key={provider.id}>

                <div className="admin-provider-details">

                  <h3>{provider.business_name}</h3>

                  <p><strong>Email:</strong> {provider.email}</p>
                  <p><strong>Phone:</strong> {provider.phone}</p>
                  <p><strong>Area:</strong> {provider.area}</p>
                  <p><strong>Address:</strong> {provider.address}</p>
                  <p><strong>Description:</strong> {provider.description}</p>

                  <p>
                    <strong>Status:</strong>{' '}
                    <span className={`admin-status ${provider.approval_status.toLowerCase()}`}>
                      {provider.approval_status}
                    </span>
                  </p>

                  {provider.rejection_reason && (
                    <p>
                      <strong>Rejection reason:</strong>{' '}
                      {provider.rejection_reason}
                    </p>
                  )}

                </div>

                {provider.approval_status === 'Pending' && (

                  <div className="admin-provider-actions">

                    <input
                      type="text"
                      placeholder="Reason if rejecting"
                      value={reasons[provider.id] || ''}
                      onChange={event =>
                        setReasons({
                          ...reasons,
                          [provider.id]: event.target.value
                        })
                      }
                    />

                    <button
                      className="admin-approve-button"
                      disabled={actionId !== null}
                      onClick={() =>
                        handleApproval(provider.id, 'Approved')
                      }
                    >
                      {actionId === provider.id ? 'Please wait...' : 'Approve'}
                    </button>

                    <button
                      className="admin-reject-button"
                      disabled={actionId !== null}
                      onClick={() =>
                        handleApproval(provider.id, 'Rejected')
                      }
                    >
                      Reject
                    </button>

                  </div>

                )}

              </div>

            ))
          )}

        </section>

      </main>
    </div>
  )
}

export default AdminDashboard
