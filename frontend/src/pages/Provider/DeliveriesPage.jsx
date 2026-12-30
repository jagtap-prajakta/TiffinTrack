import { useEffect, useState } from 'react'
import api from '../../services/api'
import AsyncState from '../../components/AsyncState'
import { getLocalDate } from '../../utils/date'
import { getErrorMessage } from '../../utils/errors'

export default function DeliveriesPage() {
  const [date, setDate] = useState(getLocalDate)
  const [deliveries, setDeliveries] = useState([])
  const [savingKey, setSavingKey] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  function loadDeliveries(serviceDate = date) {
    api.get('/deliveries/', { params: { date: serviceDate } })
      .then(({ data }) => setDeliveries(data))
      .catch(requestError => setError(getErrorMessage(requestError, 'Could not load delivery records.')))
      .finally(() => setLoading(false))
  }

  useEffect(() => { loadDeliveries() }, [])

  function searchDate(event) {
    event.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')
    loadDeliveries(date)
  }

  async function updateDelivery(delivery, status) {
    const key = `${delivery.enrollment_id}-${delivery.menu_id}`
    setSavingKey(key)
    setError('')
    setMessage('')
    try {
      const { data } = await api.post('/deliveries/', {
        enrollment_id: delivery.enrollment_id,
        menu_id: delivery.menu_id,
        status,
      })
      setDeliveries(current => current.map(item => (
        item.enrollment_id === delivery.enrollment_id && item.menu_id === delivery.menu_id
          ? { ...item, id: data.id, status: data.status }
          : item
      )))
      setMessage('Delivery record saved.')
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Could not update this delivery.'))
    } finally {
      setSavingKey('')
    }
  }

  return (
    <div className="content">
      <div className="page-heading"><h1>Delivery records</h1><p>Record which enrolled students received each completed meal.</p></div>
      {message && <p className="success-message">{message}</p>}
      <form className="panel form-grid" onSubmit={searchDate}>
        <label>Delivery date<input type="date" value={date} max={getLocalDate()} onChange={event => setDate(event.target.value)} required /></label>
        <button className="btn" type="submit">Load deliveries</button>
      </form>
      <section className="panel upcoming">
        <AsyncState loading={loading} error={error}>
          {deliveries.length ? <table><thead><tr><th>STUDENT</th><th>EMAIL</th><th>PLAN</th><th>MEAL</th><th>MENU</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>
            {deliveries.map(delivery => {
              const key = `${delivery.enrollment_id}-${delivery.menu_id}`
              return <tr key={key}>
                <td>{delivery.student_name}</td><td>{delivery.student_email}</td><td>{delivery.plan_name}</td><td>{delivery.meal_type}</td><td>{delivery.description}</td><td>{delivery.status.replace('_', ' ')}</td>
                <td><div className="table-actions"><button className="outline-btn" disabled={savingKey === key} onClick={() => updateDelivery(delivery, 'delivered')}>{savingKey === key ? 'Saving...' : 'Delivered'}</button><button className="outline-btn" disabled={savingKey === key} onClick={() => updateDelivery(delivery, 'not_delivered')}>Not delivered</button></div></td>
              </tr>
            })}
          </tbody></table> : !loading && <p>No completed menus or eligible student meals were found for this date.</p>}
        </AsyncState>
      </section>
    </div>
  )
}
