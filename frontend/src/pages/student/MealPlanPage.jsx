import { useEffect, useState } from 'react'
import api from '../../services/api'
import AsyncState from '../../components/AsyncState'
import { getErrorMessage } from '../../utils/errors'

export default function MealPlansPage() {
  const [plans, setPlans] = useState([])
  const [enrollments, setEnrollments] = useState([])
  const [menus, setMenus] = useState([])
  const [holidays, setHolidays] = useState([])
  const [loading, setLoading] = useState(true)
  const [savingId, setSavingId] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  function loadPlans() {
    return Promise.all([api.get('/plans/'), api.get('/enrollments/'), api.get('/menus/'), api.get('/provider/holidays/')])
      .then(([planResponse, enrollmentResponse, menuResponse, holidayResponse]) => {
        setPlans(planResponse.data)
        setEnrollments(enrollmentResponse.data)
        setMenus(menuResponse.data)
        setHolidays(holidayResponse.data)
      })
      .catch(requestError => setError(getErrorMessage(requestError, 'Could not load meal plans and menus.')))
      .finally(() => setLoading(false))
  }

  useEffect(() => { loadPlans() }, [])

  async function enroll(planId) {
    setError('')
    setMessage('')
    setSavingId(`plan-${planId}`)
    try {
      await api.post('/enrollments/', { plan: planId })
      setMessage('Your enrollment request was saved.')
      await loadPlans()
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Could not enroll in this plan.'))
    } finally {
      setSavingId(null)
    }
  }

  async function cancelEnrollment(enrollment) {
    setError('')
    setMessage('')
    setSavingId(`enrollment-${enrollment.id}`)
    try {
      await api.patch(`/enrollments/${enrollment.id}/`, { status: 'cancelled' })
      setMessage('Your enrollment was cancelled.')
      await loadPlans()
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Could not cancel this enrollment.'))
    } finally {
      setSavingId(null)
    }
  }

  return (
    <div className="content">
      <div className="page-heading"><h1>Meal plans & menu</h1><p>Plans and weekly menus published by approved kitchens.</p></div>
      {message && <p className="success-message">{message}</p>}
      <AsyncState loading={loading} error={error}>
        <>
          <div className="plan-grid">
            {plans.map(plan => {
              const enrollment = enrollments.find(item => item.plan === plan.id && item.status !== 'cancelled')
              const active = enrollment?.status === 'active'
              const savingPlan = savingId === `plan-${plan.id}`
              return <article className={`plan-card ${active ? 'selected' : ''}`} key={plan.id}>
                <h3>{plan.name}</h3><div className="price">₹{plan.price_per_meal}<small> / meal</small></div>
                <p>{plan.description || plan.meal_type} · {plan.duration}</p>
                <p>{plan.provider_name}</p>
                <button className={active || enrollment || savingPlan ? 'outline-btn' : 'btn'} disabled={Boolean(enrollment) || savingPlan} onClick={() => enroll(plan.id)}>
                  {savingPlan ? 'Saving...' : active ? 'Your active plan' : enrollment ? `Your ${enrollment.status} plan` : 'Choose this plan'}
                </button>
              </article>
            })}
          </div>
          {!plans.length && <p>No available meal plans have been published.</p>}
          <section className="panel"><h3>Your enrollments</h3>
            {enrollments.length ? <table><thead><tr><th>PLAN</th><th>KITCHEN</th><th>START DATE</th><th>END DATE</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>
              {enrollments.map(enrollment => <tr key={enrollment.id}>
                <td>{enrollment.plan_name}</td><td>{enrollment.provider_name}</td><td>{enrollment.start_date}</td><td>{enrollment.end_date || '—'}</td><td>{enrollment.status}</td>
                <td>{enrollment.status === 'active' && <button className="outline-btn" disabled={savingId === `enrollment-${enrollment.id}`} onClick={() => cancelEnrollment(enrollment)}>{savingId === `enrollment-${enrollment.id}` ? 'Saving...' : 'Cancel enrollment'}</button>}</td>
              </tr>)}
            </tbody></table> : <p>You have not enrolled in a meal plan yet.</p>}
          </section>
          <section className="panel"><h3>Published menus</h3>
            {menus.length ? <table><thead><tr><th>DATE</th><th>MEAL</th><th>MENU</th><th>KITCHEN</th></tr></thead><tbody>
              {menus.map(menu => <tr key={menu.id}><td>{menu.date}</td><td>{menu.meal_type}</td><td>{menu.description}</td><td>{menu.provider_name}</td></tr>)}
            </tbody></table> : <p>Enroll in a plan to view your kitchen's menus.</p>}
          </section>
          <section className="panel upcoming"><h3>Provider holidays</h3>
            {holidays.length ? <table><thead><tr><th>DATE</th><th>KITCHEN</th><th>REASON</th></tr></thead><tbody>
              {holidays.map(holiday => <tr key={holiday.id}><td>{holiday.date}</td><td>{holiday.provider_name || 'Your provider'}</td><td>{holiday.reason || 'Kitchen closed'}</td></tr>)}
            </tbody></table> : <p>No provider holidays have been announced.</p>}
          </section>
        </>
      </AsyncState>
    </div>
  )
}
