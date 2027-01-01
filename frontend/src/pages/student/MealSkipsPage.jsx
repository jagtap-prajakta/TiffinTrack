import { useEffect, useState } from 'react'
import api from '../../services/api'
import AsyncState from '../../components/AsyncState'
import { getLocalDate } from '../../utils/date'
import { getErrorMessage } from '../../utils/errors'

export default function MealSkipsPage() {
  const [enrollments, setEnrollments] = useState([])
  const [skips, setSkips] = useState([])
  const [today] = useState(getLocalDate)
  const [enrollmentId, setEnrollmentId] = useState('')
  const [mealType, setMealType] = useState('Lunch')
  const [date, setDate] = useState(getLocalDate)
  const [reason, setReason] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [cancellingId, setCancellingId] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  function loadSkips() {
    Promise.all([api.get('/enrollments/'), api.get('/skips/')])
      .then(([enrollmentResponse, skipResponse]) => {
        const active = enrollmentResponse.data.filter(item => item.status === 'active')
        setEnrollments(active)
        setEnrollmentId(current => current || String(active[0]?.id || ''))
        setSkips(skipResponse.data)
      })
      .catch(() => setError('Could not load your enrollments and skips.'))
      .finally(() => setLoading(false))
  }

  useEffect(loadSkips, [])

  async function submitSkip(event) {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    setMessage('')
    try {
      await api.post('/skips/', { enrollment: Number(enrollmentId), date, meal_type: mealType, reason })
      setMessage('Your meal skip was confirmed.')
      setReason('')
      loadSkips()
    } catch (requestError) {
      setError(requestError.response?.data?.detail || requestError.response?.data?.non_field_errors?.[0] || 'Could not submit this skip. Check the cutoff time and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  async function cancelSkip(skip) {
    setError('')
    setMessage('')
    setCancellingId(skip.id)
    try {
      await api.delete(`/skips/${skip.id}/`)
      setMessage('Your meal skip was cancelled.')
      loadSkips()
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Could not cancel this meal skip.'))
    } finally {
      setCancellingId(null)
    }
  }

  function canCancel(skip) {
    if (skip.status !== 'confirmed' || skip.date < today) return false
    if (skip.date > today) return true
    return new Date().toTimeString().slice(0, 5) <= skip.provider_cutoff_time
  }

  const selectedEnrollment = enrollments.find(item => String(item.id) === enrollmentId)
  const mealOptions = selectedEnrollment?.plan_meal_type === 'Full Day'
    ? ['Breakfast', 'Lunch', 'Dinner']
    : selectedEnrollment?.plan_meal_type ? [selectedEnrollment.plan_meal_type] : ['Lunch']

  return (
    <div className="content">
      <div className="page-heading"><h1>Meal skips</h1><p>Request a skip for an active enrollment before your provider's cutoff.</p></div>
      {message && <p className="success-message">{message}</p>}
      <AsyncState loading={loading} error={error}>
        <>
          <form className="panel" onSubmit={submitSkip}>
            <h3>Schedule a meal skip</h3>
            {!enrollments.length ? <p>You need an active enrollment before you can skip meals.</p> : <>
              <div className="form-grid">
                <label>Meal plan<select value={enrollmentId} onChange={event => setEnrollmentId(event.target.value)}>{enrollments.map(item => <option key={item.id} value={item.id}>{item.plan_name} · {item.provider_name}</option>)}</select></label>
                <label>Meal date<input type="date" value={date} min={today} onChange={event => setDate(event.target.value)} required /></label>
                <label>Meal<select value={mealType} onChange={event => setMealType(event.target.value)}>{mealOptions.map(meal => <option key={meal}>{meal}</option>)}</select></label>
                <label>Reason (optional)<input value={reason} onChange={event => setReason(event.target.value)} maxLength={200} /></label>
              </div>
              <button className="btn" type="submit" disabled={submitting}>{submitting ? 'Submitting...' : 'Confirm skip'}</button>
            </>}
          </form>
          <section className="panel upcoming"><h3>Your skip history</h3>
            {skips.length ? <table><thead><tr><th>DATE</th><th>MEAL</th><th>KITCHEN</th><th>REASON</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>
              {skips.map(skip => <tr key={skip.id}><td>{skip.date}</td><td>{skip.meal_type}</td><td>{skip.provider_name}</td><td>{skip.reason || '—'}</td><td>{skip.status}</td><td>{canCancel(skip) && <button className="outline-btn" disabled={cancellingId === skip.id} onClick={() => cancelSkip(skip)}>{cancellingId === skip.id ? 'Cancelling...' : 'Cancel skip'}</button>}</td></tr>)}
            </tbody></table> : <p>You have not requested any meal skips.</p>}
          </section>
        </>
      </AsyncState>
    </div>
  )
}
