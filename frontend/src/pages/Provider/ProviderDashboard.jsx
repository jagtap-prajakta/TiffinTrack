import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import AsyncState from '../../components/AsyncState'
import { getLocalDate } from '../../utils/date'

export default function ProviderDashboard() {
  const [data, setData] = useState({ enrollments: [], skips: [], menus: [], bills: [], deliveries: [] })
  const [today] = useState(getLocalDate)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([
      api.get('/enrollments/'),
      api.get('/skips/'),
      api.get('/menus/'),
      api.get('/bills/'),
      api.get('/deliveries/', { params: { date: today } }),
    ]).then(([enrollments, skips, menus, bills, deliveries]) => setData({
        enrollments: enrollments.data,
        skips: skips.data,
        menus: menus.data,
        bills: bills.data,
        deliveries: deliveries.data,
      }))
      .catch(() => setError('Could not load provider dashboard data.'))
      .finally(() => setLoading(false))
  }, [today])

  const activeEnrollments = data.enrollments.filter(item => item.status === 'active')
  const activeEnrollmentIds = new Set(activeEnrollments.map(item => item.id))
  const todaysSkips = data.skips.filter(item => item.date === today && activeEnrollmentIds.has(item.enrollment))
  const todaysMenus = data.menus.filter(item => item.date === today)
  const pendingAmount = data.bills.reduce((sum, bill) => sum + Number(bill.pending_amount), 0)

  function preparationCount(mealType) {
    const planCount = activeEnrollments.filter(item => item.plan_meal_type === mealType || item.plan_meal_type === 'Full Day').length
    const skippedCount = todaysSkips.filter(item => item.meal_type === mealType).length
    const recordedCount = data.deliveries.filter(item => (
      activeEnrollmentIds.has(item.enrollment_id)
      && item.meal_type === mealType
      && item.status !== 'pending'
    )).length
    return Math.max(planCount - skippedCount - recordedCount, 0)
  }

  return (
    <div className="content">
      <div className="page-heading"><h1>Your kitchen, at a glance</h1><p>Current enrollments, menus, skips and unpaid bills.</p></div>
      <AsyncState loading={loading} error={error}>
        <>
          <div className="stat-grid">
            <div className="stat featured"><small>ACTIVE ENROLLMENTS</small><h2>{activeEnrollments.length}</h2><p>Based on your current records</p></div>
            <div className="stat"><small>MEALS TO PREPARE TODAY</small><h2>{todaysMenus.reduce((sum, menu) => sum + preparationCount(menu.meal_type), 0)}</h2><p>{todaysMenus.length} published menus today</p></div>
            <div className="stat"><small>APPROVED SKIPS TODAY</small><h2>{todaysSkips.length}</h2><p>From your enrolled students</p></div>
            <div className="stat"><small>PENDING COLLECTIONS</small><h2>₹{pendingAmount.toFixed(2)}</h2><p>Across current bill records</p></div>
          </div>
          <div className="dashboard-grid">
            <section className="panel"><h3>Today's kitchen plan</h3>
              {todaysMenus.length ? todaysMenus.map(menu => <div className="menu-card" key={menu.id}>
                <strong>{preparationCount(menu.meal_type)} {menu.meal_type.toUpperCase()}</strong>
                <h4>{menu.description}</h4>
                <p>{menu.notes}</p>
              </div>) : <p>No menus have been published for today.</p>}
            </section>
            <section className="action-panel"><h3>Manage your kitchen</h3><p>Publish menus, check student enrollments, and record payments.</p>
              <Link className="btn" to="/provider/meals">Manage menus →</Link>
              <Link className="secondary-btn" to="/provider/users">View enrollments</Link>
              <Link className="secondary-btn" to="/provider/billing">Manage billing</Link>
            </section>
          </div>
        </>
      </AsyncState>
    </div>
  )
}
