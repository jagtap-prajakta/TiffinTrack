import { useEffect, useState } from 'react'
import api from '../../services/api'
import AsyncState from '../../components/AsyncState'

export default function AdminDashboard() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/admin/users/')
      .then(({ data }) => setUsers(data))
      .catch(() => setError('Could not load administrator statistics.'))
      .finally(() => setLoading(false))
  }, [])

  const students = users.filter(user => user.role === 'student')
  const providers = users.filter(user => user.role === 'provider')
  const admins = users.filter(user => user.role === 'admin')
  const pending = providers.filter(user => user.provider_status === 'pending')

  return (
    <div className="content">
      <div className="page-heading"><h1>Workspace overview</h1><p>Current user and provider approval counts.</p></div>
      <AsyncState loading={loading} error={error}>
        <div className="stat-grid">
          <div className="stat featured"><small>TOTAL USERS</small><h2>{users.length}</h2><p>Across all workspaces</p></div>
          <div className="stat"><small>STUDENTS</small><h2>{students.length}</h2><p>{students.filter(user => user.is_active).length} active</p></div>
          <div className="stat"><small>TIFFIN PROVIDERS</small><h2>{providers.length}</h2><p>{pending.length} waiting for approval</p></div>
          <div className="stat"><small>ADMINISTRATORS</small><h2>{admins.length}</h2><p>Administrator accounts</p></div>
        </div>
      </AsyncState>
    </div>
  )
}
