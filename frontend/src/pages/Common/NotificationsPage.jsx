import { useEffect, useState } from 'react'
import api from '../../services/api'
import AsyncState from '../../components/AsyncState'

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/notifications/')
      .then(({ data }) => setNotifications(data))
      .catch(() => setError('Could not load notifications.'))
      .finally(() => setLoading(false))
  }, [])

  async function markRead(notification) {
    try {
      const { data } = await api.patch(`/notifications/${notification.id}/`, { is_read: true })
      setNotifications(current => current.map(item => item.id === data.id ? data : item))
    } catch {
      setError('Could not update this notification.')
    }
  }

  return (
    <div className="content">
      <div className="page-heading"><h1>Notifications</h1><p>Updates for your TiffinTrack account.</p></div>
      <AsyncState loading={loading} error={error}>
        <section className="panel">
          {notifications.length ? notifications.map(item => <article className="notification-item" key={item.id}>
            <div><h3>{item.title}</h3><p>{item.message}</p><small>{new Date(item.created_at).toLocaleString()}</small></div>
            {!item.is_read && <button className="outline-btn" onClick={() => markRead(item)}>Mark read</button>}
          </article>) : <p>No notifications yet.</p>}
        </section>
      </AsyncState>
    </div>
  )
}
