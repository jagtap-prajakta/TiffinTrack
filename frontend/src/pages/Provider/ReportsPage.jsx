import { useEffect, useState } from 'react'
import api from '../../services/api'
import AsyncState from '../../components/AsyncState'
import { getCurrentMonth } from '../../utils/date'
import { getErrorMessage } from '../../utils/errors'

const emptyReport = {
  completed_menus: 0,
  planned_deliveries: 0,
  delivered: 0,
  not_delivered: 0,
  pending: 0,
  total_billed: 0,
  total_paid: 0,
  total_pending: 0,
  recent_deliveries: [],
}

export default function ReportsPage() {
  const [month, setMonth] = useState(getCurrentMonth)
  const [report, setReport] = useState(emptyReport)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  function loadReport(selectedMonth = month) {
    api.get('/provider/reports/', { params: { month: selectedMonth } })
      .then(({ data }) => setReport(data))
      .catch(requestError => setError(getErrorMessage(requestError, 'Could not load provider reports.')))
      .finally(() => setLoading(false))
  }

  useEffect(() => { loadReport() }, [])

  function searchReport(event) {
    event.preventDefault()
    setLoading(true)
    setError('')
    loadReport(month)
  }

  function rupees(value) {
    return `₹${Number(value).toFixed(2)}`
  }

  return (
    <div className="content">
      <div className="page-heading"><h1>Kitchen reports</h1><p>Monthly meal delivery and billing totals from your records.</p></div>
      <form className="panel form-grid" onSubmit={searchReport}>
        <label>Report month<input type="month" value={month} onChange={event => setMonth(event.target.value)} required /></label>
        <button className="btn" type="submit">Load report</button>
      </form>
      <AsyncState loading={loading} error={error}>
        <>
          <div className="stat-grid upcoming">
            <div className="stat featured"><small>COMPLETED MENUS</small><h2>{report.completed_menus}</h2></div>
            <div className="stat"><small>PLANNED DELIVERIES</small><h2>{report.planned_deliveries}</h2></div>
            <div className="stat"><small>DELIVERED</small><h2>{report.delivered}</h2></div>
            <div className="stat"><small>NOT DELIVERED</small><h2>{report.not_delivered}</h2></div>
            <div className="stat"><small>DELIVERY RECORDS PENDING</small><h2>{report.pending}</h2></div>
            <div className="stat"><small>TOTAL BILLED</small><h2>{rupees(report.total_billed)}</h2></div>
            <div className="stat"><small>PAID</small><h2>{rupees(report.total_paid)}</h2></div>
            <div className="stat"><small>PENDING BALANCE</small><h2>{rupees(report.total_pending)}</h2></div>
          </div>
          <section className="panel"><h3>Recorded deliveries</h3>
            {report.recent_deliveries.length ? <table><thead><tr><th>DATE</th><th>STUDENT</th><th>PLAN</th><th>MEAL</th><th>MENU</th><th>STATUS</th></tr></thead><tbody>
              {report.recent_deliveries.map(delivery => <tr key={delivery.id}>
                <td>{delivery.date}</td><td>{delivery.student_name}</td><td>{delivery.plan_name}</td><td>{delivery.meal_type}</td><td>{delivery.description}</td><td>{delivery.status.replace('_', ' ')}</td>
              </tr>)}
            </tbody></table> : <p>No delivery records were saved for this month.</p>}
          </section>
        </>
      </AsyncState>
    </div>
  )
}
