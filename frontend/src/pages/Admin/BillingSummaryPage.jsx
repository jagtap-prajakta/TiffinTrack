import { useEffect, useState } from 'react'
import api from '../../services/api'
import AsyncState from '../../components/AsyncState'

export default function BillingSummaryPage() {
  const [summary, setSummary] = useState({ total_billed: 0, total_paid: 0, total_pending: 0, bills: [], recent_payments: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/admin/billing/')
      .then(({ data }) => setSummary(data))
      .catch(() => setError('Could not load billing summaries.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="content">
      <div className="page-heading"><h1>System billing</h1><p>Billing and payment totals across all providers.</p></div>
      <AsyncState loading={loading} error={error}>
        <>
          <div className="stat-grid">
            <div className="stat featured"><small>TOTAL BILLED</small><h2>₹{summary.total_billed}</h2></div>
            <div className="stat"><small>PAYMENTS RECEIVED</small><h2>₹{summary.total_paid}</h2></div>
            <div className="stat"><small>PENDING BALANCE</small><h2>₹{summary.total_pending}</h2></div>
            <div className="stat"><small>MONTHLY BILLS</small><h2>{summary.bills.length}</h2></div>
          </div>
          <section className="panel"><h3>Recent student bills</h3>
            {summary.bills.length ? <table><thead><tr><th>STUDENT</th><th>KITCHEN</th><th>MONTH</th><th>TOTAL</th><th>PAID</th><th>PENDING</th><th>STATUS</th></tr></thead><tbody>
              {summary.bills.map(bill => <tr key={bill.id}><td>{bill.student_name}</td><td>{bill.provider_name}</td><td>{bill.month}</td><td>₹{bill.total_amount}</td><td>₹{bill.amount_paid}</td><td>₹{bill.pending_amount}</td><td>{bill.status}</td></tr>)}
            </tbody></table> : <p>No bills have been generated.</p>}
          </section>
          <section className="panel upcoming"><h3>Recent payments</h3>
            {summary.recent_payments.length ? <table><thead><tr><th>STUDENT</th><th>KITCHEN</th><th>METHOD</th><th>AMOUNT</th><th>DATE</th></tr></thead><tbody>
              {summary.recent_payments.map(payment => <tr key={payment.id}><td>{payment.student_name}</td><td>{payment.provider_name}</td><td>{payment.method}</td><td>₹{payment.amount}</td><td>{new Date(payment.paid_at).toLocaleDateString()}</td></tr>)}
            </tbody></table> : <p>No payments have been received.</p>}
          </section>
        </>
      </AsyncState>
    </div>
  )
}
