
import { useEffect, useState, useCallback } from 'react'
import { apiRequest } from '../services/api'
import './NotificationBell.css'

function NotificationBell() {
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [isOpen, setIsOpen] = useState(false)
  const [error, setError] = useState('')

  const token = localStorage.getItem('accessToken')

  const loadNotifications = useCallback(async () => {
    try {
      const [notificationData, countData] = await Promise.all([
        apiRequest('/notifications/', 'GET', null, token),
        apiRequest('/notifications/unread-count/', 'GET', null, token)
      ])

      setNotifications(notificationData)
      setUnreadCount(countData.unread_count)
      setError('')
    } catch (err) {
      setError(err.message || 'Unable to load notifications.')
    }
  }, [token])

  useEffect(() => {
  const timer = setTimeout(() => {
    loadNotifications()
  }, 0)

  const interval = setInterval(() => {
    loadNotifications()
  }, 30000)

  return () => {
    clearTimeout(timer)
    clearInterval(interval)
  }
}, [loadNotifications])

  async function handleMarkRead(id) {
    try {
      await apiRequest(
        `/notifications/${id}/read/`,
        'PATCH',
        null,
        token
      )

      await loadNotifications()
    } catch (err) {
      setError(err.message || 'Unable to update notification.')
    }
  }

  async function handleMarkAllRead() {
    try {
      await apiRequest(
        '/notifications/read-all/',
        'PATCH',
        null,
        token
      )

      await loadNotifications()
    } catch (err) {
      setError(err.message || 'Unable to update notifications.')
    }
  }

  function formatNotificationDate(date) {
    return new Date(date).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="notification-container">
      <button
        type="button"
        className="notification-bell"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Notifications"
      >
        <span>&#128276;</span>

        {unreadCount > 0 && (
          <span className="notification-count">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="notification-dropdown">
          <div className="notification-heading">
            <h3>Notifications</h3>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
              >
                Mark all as read
              </button>
            )}
          </div>

          {error && (
            <p className="notification-error">{error}</p>
          )}

          {notifications.length > 0 ? (
            <div className="notification-list">
              {notifications.map(notification => (
                <div
                  key={notification.id}
                  className={`notification-item ${
                    notification.is_read ? '' : 'unread'
                  }`}
                >
                  <div className="notification-item-heading">
                    <strong>{notification.title}</strong>

                    {!notification.is_read && (
                      <span className="unread-dot"></span>
                    )}
                  </div>

                  <p>{notification.message}</p>

                  <small>
                    {formatNotificationDate(notification.created_at)}
                  </small>

                  {!notification.is_read && (
                    <button
                      type="button"
                      className="mark-read-button"
                      onClick={() => handleMarkRead(notification.id)}
                    >
                      Mark as read
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="no-notifications">
              No notifications yet.
            </p>
          )}
        </div>
      )}
    </div>
  )
}

export default NotificationBell
