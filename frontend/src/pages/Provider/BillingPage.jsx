import { useEffect, useState } from 'react'
import api from '../../services/api'
import AsyncState from '../../components/AsyncState'
import { getCurrentMonth } from '../../utils/date'

export default function BillingPage() {
  const [bills, setBills] = useState([])
  const [payments, setPayments] = useState([])
  const [billId, setBillId] = useState('')
  const [amount, setAmount] = useState('')
  const [method, setMethod] = useState('UPI')
  const [reference, setReference] = useState('')
  const [month, setMonth] = useState(getCurrentMonth)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  function loadBilling() {
    Promise.all([api.get('/bills/'), api.get('/payments/')])
      .then(([billResponse, paymentResponse]) => {
        setBills(billResponse.data)
        setPayments(paymentResponse.data)
      })
      .catch(() => setError('Could not load bills and payments.'))
      .finally(() => setLoading(false))
  }

  useEffect(loadBilling, [])

  const pendingBills = bills.filter(bill => Number(bill.pending_amount) > 0)

  async function recordPayment(event) {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    setMessage('')
    const selectedBill = pendingBills.find(bill => String(bill.id) === billId)
    if (!selectedBill) {
      setError('Choose a bill with an outstanding balance.')
      setSubmitting(false)
      return
    }
    try {
      await api.post('/payments/', {
        student: selectedBill.student,
        bill: selectedBill.id,
        amount,
        method,
        reference,
      })
      setMessage('Payment recorded and the bill balance was updated.')
      setAmount('')
      setReference('')
      loadBilling()
    } catch (requestError) {
      setError(requestError.response?.data?.amount || requestError.response?.data?.detail || 'Could not record this payment.')
    } finally {
      setSubmitting(false)
    }
  }

  async function generateBills(event) {
    event.preventDefault()
    setError('')
    setMessage('')
    try {
      const { data } = await api.post('/bills/generate/', { month })
      setMessage(`Generated or updated ${data.length} bill${data.length === 1 ? '' : 's'} for ${month}.`)
      loadBilling()
    } catch (requestError) {
      setError(requestError.response?.data?.month || requestError.response?.data?.detail || 'Could not generate monthly bills.')
    }
  }

  function chooseBill(id) {
    setBillId(id)
  }

  return (
    <div className="content">
      <div className="page-heading"><h1>Billing & payments</h1><p>View student balances and record payments received.</p></div>
      {message && <p className="success-message">{message}</p>}
      <AsyncState loading={loading} error={error}>
        <>
          <section className="panel">
            <h3>Generate monthly bills</h3>
            <p>Only meals marked delivered are charged. Kitchen holidays and student meal skips are excluded.</p>
            <form onSubmit={generateBills} className="form-grid">
              <label>Billing month<input type="month" value={month} onChange={event => setMonth(event.target.value)} required /></label>
              <button className="btn" type="submit">Generate bills</button>
            </form>
          </section>
          <section className="panel"><h3>Record payment</h3>
            {pendingBills.length ? <form onSubmit={recordPayment}>
              <div className="form-grid">
                <label>Student bill<select required value={billId} onChange={event => chooseBill(event.target.value)}><option value="">Select a pending bill</option>{pendingBills.map(bill => <option key={bill.id} value={bill.id}>{bill.student_name} · {bill.month} · ₹{bill.pending_amount} due</option>)}</select></label>
                <label>Amount<input type="number" min="0.01" max={pendingBills.find(bill => String(bill.id) === billId)?.pending_amount} step="0.01" value={amount} onChange={event => setAmount(event.target.value)} required /></label>
                <label>Method<select value={method} onChange={event => setMethod(event.target.value)}><option>UPI</option><option>Cash</option><option>Bank transfer</option></select></label>
                <label>Reference (optional)<input value={reference} maxLength={100} onChange={event => setReference(event.target.value)} /></label>
              </div>
              <button className="btn" type="submit" disabled={submitting}>{submitting ? 'Saving...' : 'Record payment'}</button>
            </form> : <p>No unpaid bills are available for payment.</p>}
          </section>
          <section className="panel upcoming"><h3>Student bills</h3>
            {bills.length ? <table><thead><tr><th>STUDENT</th><th>MONTH</th><th>MEALS</th><th>TOTAL</th><th>PAID</th><th>PENDING</th><th>STATUS</th></tr></thead><tbody>
              {bills.map(bill => <tr key={bill.id}><td>{bill.student_name}</td><td>{bill.month}</td><td>{bill.meal_count}</td><td>₹{bill.total_amount}</td><td>₹{bill.amount_paid}</td><td>₹{bill.pending_amount}</td><td>{bill.status}</td></tr>)}
            </tbody></table> : <p>No bills have been recorded yet.</p>}
          </section>
          <section className="panel upcoming"><h3>Recent payments</h3>
            {payments.length ? <table><thead><tr><th>STUDENT</th><th>DATE</th><th>METHOD</th><th>REFERENCE</th><th>AMOUNT</th></tr></thead><tbody>
              {payments.map(payment => <tr key={payment.id}><td>{payment.student_name}</td><td>{new Date(payment.paid_at).toLocaleDateString()}</td><td>{payment.method}</td><td>{payment.reference || '—'}</td><td>₹{payment.amount}</td></tr>)}
            </tbody></table> : <p>No payments have been recorded yet.</p>}
          </section>
        </>
      </AsyncState>
    </div>
  )
}
