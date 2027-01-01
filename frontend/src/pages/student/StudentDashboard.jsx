import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import { useAuth } from '../../context/useAuth'
import AsyncState from '../../components/AsyncState'
import { getLocalDate } from '../../utils/date'

export default function StudentDashboard() {
  const { user } = useAuth()
  const [today] = useState(getLocalDate)
  const [data, setData] = useState({ enrollments: [], menus: [], skips: [], bills: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([
      api.get('/enrollments/'),
      api.get('/menus/'),
      api.get('/skips/'),
      api.get('/bills/'),
    ]).then(([enrollments, menus, skips, bills]) => {
      setData({
        enrollments: enrollments.data,
        menus: menus.data,
        skips: skips.data,
        bills: bills.data,
      })
    }).catch(() => setError('Could not load your dashboard. Please try again.'))
      .finally(() => setLoading(false))
  }, [])

  const activeEnrollments = data.enrollments.filter(item => item.status === 'active')
  const todayMenus = data.menus.filter(item => item.date === today)
  const upcomingMenus = data.menus.filter(item => item.date > today).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5)
  const pending = data.bills.reduce((sum, bill) => sum + Number(bill.pending_amount), 0)
  const monthSkips = data.skips.filter(item => item.date.slice(0, 7) === today.slice(0, 7))

  return (
    <div className="content">
      <div className="page-heading"><h1>Good afternoon, {user?.full_name || 'there'}</h1><p>Your meals and account information from your kitchen.</p></div>
      <AsyncState loading={loading} error={error}>
        <>
          <div className="stat-grid student-stats">
            <div className="stat featured"><small>ACTIVE ENROLLMENTS</small><h2>{activeEnrollments.length}</h2><p>{activeEnrollments.map(item => item.plan_name).join(', ') || 'Choose a meal plan'}</p></div>
            <div className="stat"><small>UPCOMING MENU ITEMS</small><h2>{upcomingMenus.length}</h2><p>Published by your kitchen</p></div>
            <div className="stat"><small>MEALS SKIPPED THIS MONTH</small><h2>{monthSkips.length}</h2><p>Confirmed skip requests</p></div>
            <div className="stat"><small>PENDING BILLS</small><h2>₹{pending.toFixed(2)}</h2><p>Across your bill history</p></div>
          </div>
          <div className="dashboard-grid">
            <section className="panel"><h3>Today's menu</h3>
              {todayMenus.length ? todayMenus.map(menu => <div className="menu-card" key={menu.id}><strong>{menu.meal_type.toUpperCase()}</strong><h4>{menu.description}</h4><p>{menu.notes}</p></div>) : <p>No menu has been published for today.</p>}
            </section>
            <section className="action-panel"><h3>Manage your meal routine</h3><p>Browse available plans, request skips before your provider's cutoff, or review your bills.</p><Link className="btn" to="/student/plans">Browse meal plans →</Link><Link className="secondary-btn" to="/student/skips">Manage meal skips</Link><Link className="secondary-btn" to="/student/bills">View bills</Link></section>
          </div>
          <section className="panel upcoming"><h3>Upcoming menus</h3>
            {upcomingMenus.length ? <table><thead><tr><th>DATE</th><th>MEAL</th><th>MENU</th><th>KITCHEN</th></tr></thead><tbody>
              {upcomingMenus.map(menu => <tr key={menu.id}><td>{menu.date}</td><td>{menu.meal_type}</td><td>{menu.description}</td><td>{menu.provider_name || 'Your provider'}</td></tr>)}
            </tbody></table> : <p>No upcoming menus are published yet.</p>}
          </section>
        </>
      </AsyncState>
    </div>
  )
}
