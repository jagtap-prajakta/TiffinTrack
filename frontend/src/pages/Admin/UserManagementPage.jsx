import { useEffect, useState } from 'react'
import api from '../../services/api'
import AsyncState from '../../components/AsyncState'
import { getErrorMessage } from '../../utils/errors'

export default function UserManagementPage() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  function loadUsers() {
    api.get('/admin/users/')
      .then(({ data }) => setUsers(data))
      .catch(requestError => setError(getErrorMessage(requestError, 'Could not load user accounts.')))
      .finally(() => setLoading(false))
  }

  useEffect(loadUsers, [])

  async function updateUser(user, changes) {
    setError('')
    try {
      const { data } = await api.patch(`/admin/users/${user.id}/`, changes)
      setUsers(current => current.map(item => item.id === data.id ? data : item))
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Could not update this account.'))
    }
  }

  const visibleUsers = users.filter(user => `${user.full_name} ${user.email} ${user.role}`.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="content">
      <div className="page-heading"><h1>User management</h1><p>Review provider registrations and manage account access.</p></div>
      <section className="panel">
        <label className="search-label">Search users<input value={search} onChange={event => setSearch(event.target.value)} placeholder="Name, email or role" /></label>
        <AsyncState loading={loading} error={error}>
          {visibleUsers.length ? <table><thead><tr><th>NAME</th><th>EMAIL</th><th>ROLE</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>
            {visibleUsers.map(user => <tr key={user.id}>
              <td>{user.full_name}</td><td>{user.email}</td><td>{user.role}</td>
              <td>{user.role === 'provider' ? user.provider_status : user.is_active ? 'Active' : 'Inactive'}</td>
              <td>
                {user.role === 'provider' && user.provider_status === 'pending' ? <>
                  <button className="outline-btn" onClick={() => updateUser(user, { provider_status: 'approved' })}>Approve</button>
                  <button className="outline-btn" onClick={() => updateUser(user, { provider_status: 'rejected' })}>Reject</button>
                </> : <button className="outline-btn" onClick={() => updateUser(user, { is_active: !user.is_active })}>{user.is_active ? 'Deactivate' : 'Activate'}</button>}
              </td>
            </tr>)}
          </tbody></table> : !loading && <p>No users match your search.</p>}
        </AsyncState>
      </section>
    </div>
  )
}
