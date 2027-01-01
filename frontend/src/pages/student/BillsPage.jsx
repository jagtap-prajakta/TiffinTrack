import { useEffect, useState } from 'react'
import api from '../../services/api'
import AsyncState from '../../components/AsyncState'

export default function BillsPage() {
  const [bills, setBills] = useState([])
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([api.get('/bills/'), api.get('/payments/')])
      .then(([billResponse, paymentResponse]) => {
        setBills(billResponse.data)
        setPayments(paymentResponse.data)
      })
      .catch(() => setError('Could not load bills and payment history.'))
      .finally(() => setLoading(false))
  }, [])

  const pendingTotal = bills.reduce((total, bill) => total + Number(bill.pending_amount), 0)

  return (
    <div className="content">
      <div className="page-heading"><h1>Your bills & payments</h1><p>Statements recorded by your tiffin provider.</p></div>
      <AsyncState loading={loading} error={error}>
        <>
          <div className="dashboard-grid">
            <section className="panel"><h3>Bill history</h3>
              {bills.length ? <table><thead><tr><th>MONTH</th><th>KITCHEN</th><th>MEALS</th><th>TOTAL</th><th>PAID</th><th>PENDING</th><th>STATUS</th></tr></thead><tbody>
                {bills.map(bill => <tr key={bill.id}><td>{bill.month}</td><td>{bill.provider_name}</td><td>{bill.meal_count}</td><td>₹{bill.total_amount}</td><td>₹{bill.amount_paid}</td><td>₹{bill.pending_amount}</td><td>{bill.status}</td></tr>)}
              </tbody></table> : <p>No bills have been recorded yet.</p>}
            </section>
            <aside className="dark-card"><small>TOTAL PENDING</small><h2>₹{pendingTotal.toFixed(2)}</h2><p>Based on your current bill records.</p></aside>
          </div>
          <section className="panel upcoming"><h3>Payment history</h3>
            {payments.length ? <table><thead><tr><th>DATE</th><th>KITCHEN</th><th>METHOD</th><th>REFERENCE</th><th>AMOUNT</th></tr></thead><tbody>
              {payments.map(payment => <tr key={payment.id}><td>{new Date(payment.paid_at).toLocaleDateString()}</td><td>{payment.provider_name}</td><td>{payment.method}</td><td>{payment.reference || '—'}</td><td>₹{payment.amount}</td></tr>)}
            </tbody></table> : <p>No payments have been recorded yet.</p>}
          </section>
        </>
      </AsyncState>
    </div>
  )
}
