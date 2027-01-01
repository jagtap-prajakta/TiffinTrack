import { useEffect, useState } from 'react'
import api from '../services/api'

function BillingPayments() {
  const [bills, setBills] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  const [showPaymentForm, setShowPaymentForm] = useState(false)
  const [selectedBill, setSelectedBill] = useState(null)

  const [payment, setPayment] = useState({
    amount: '',
    payment_method: 'Cash',
    transaction_reference: ''
  })

  const [message, setMessage] = useState('')

  const [month, setMonth] = useState(new Date().getMonth() + 1)
  const [year, setYear] = useState(new Date().getFullYear())

  const [generating, setGenerating] = useState(false)

  useEffect(() => {
    fetchBills()
  }, [])

  const fetchBills = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/provider/bills/')

      setBills(Array.isArray(response.data) ? response.data : [])
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to load billing records. Please check your connection.'
      )
    } finally {
      setLoading(false)
    }
  }

  const totalRevenue = bills.reduce(
    (total, bill) => total + Number(bill.total_amount || 0),
    0
  )

  const totalReceived = bills.reduce(
    (total, bill) => total + Number(bill.amount_paid || 0),
    0
  )

  const totalPending = bills.reduce(
    (total, bill) => total + Number(bill.remaining_amount || 0),
    0
  )

  const filteredBills = bills.filter((bill) => {
    const matchesSearch = (bill.student_email || '')
      .toLowerCase()
      .includes(search.toLowerCase())

    const matchesStatus =
      statusFilter === 'All' || bill.payment_status === statusFilter

    return matchesSearch && matchesStatus
  })

  const openPaymentForm = (bill) => {
    setSelectedBill(bill)

    setPayment({
      amount: bill.remaining_amount,
      payment_method: 'Cash',
      transaction_reference: ''
    })

    setMessage('')
    setShowPaymentForm(true)
  }

  const recordPayment = async (e) => {
    e.preventDefault()

    if (!selectedBill) return

    try {
      setMessage('')

      await api.post(
        `/provider/bills/${selectedBill.id}/payments/`,
        payment
      )

      setMessage('Payment recorded successfully!')
      setShowPaymentForm(false)

      await fetchBills()
    } catch (err) {
      setMessage(
        err.response?.data?.error ||
        'Unable to record payment. Please try again.'
      )
    }
  }

  const generateBills = async () => {
    try {
      setGenerating(true)
      setMessage('')

      const response = await api.post('/provider/bills/generate/', {
        month: Number(month),
        year: Number(year)
      })

      setMessage(
        response.data.message || 'Monthly billing process completed.'
      )

      await fetchBills()
    } catch (err) {
      setMessage(
        err.response?.data?.error ||
        'Unable to generate bills. Please try again.'
      )
    } finally {
      setGenerating(false)
    }
  }

  const formatCurrency = (amount) => {
    return `₹${Number(amount || 0).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`
  }

  const formatDate = (date) => {
    if (!date) return '-'

    return new Date(date).toLocaleDateString('en-IN')
  }

  const getStatusClass = (status) => {
    if (status === 'Paid') return 'paid'
    if (status === 'Partially Paid') return 'partial'
    return 'pending'
  }

  return (
    <div className="billing-page">

      <style>{`
        .billing-page {
          padding: 30px;
          color: #263b2d;
          font-family: Arial, sans-serif;
        }

        .billing-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 15px;
          margin-bottom: 25px;
        }

        .billing-header h1 {
          margin: 0;
          font-size: 28px;
          color: #214b35;
        }

        .billing-header p {
          color: #788579;
          margin-top: 8px;
        }

        .billing-card {
          background: white;
          border-radius: 14px;
          padding: 22px;
          box-shadow: 0 3px 12px rgba(0,0,0,0.04);
        }

        .billing-summary {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 18px;
          margin-bottom: 25px;
        }

        .summary-label {
          color: #788579;
          font-size: 14px;
          margin-bottom: 12px;
        }

        .summary-value {
          color: #214b35;
          font-size: 25px;
          font-weight: bold;
        }

        .billing-controls {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
          align-items: center;
          margin-bottom: 20px;
        }

        .billing-controls input,
        .billing-controls select,
        .billing-controls button,
        .payment-form input,
        .payment-form select {
          padding: 11px 13px;
          border: 1px solid #dce5dc;
          border-radius: 8px;
          font-size: 14px;
        }

        .billing-controls input {
          flex: 1;
          min-width: 180px;
        }

        .green-button {
          background: #285b3d;
          color: white;
          border: none;
          border-radius: 8px;
          padding: 11px 17px;
          cursor: pointer;
          font-weight: bold;
        }

        .green-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .table-wrapper {
          overflow-x: auto;
        }

        .billing-table {
          width: 100%;
          border-collapse: collapse;
          min-width: 750px;
        }

        .billing-table th {
          text-align: left;
          color: #647568;
          background: #f5f8f3;
          padding: 14px;
          font-size: 13px;
        }

        .billing-table td {
          padding: 15px 14px;
          border-bottom: 1px solid #edf0eb;
          font-size: 14px;
        }

        .status-badge {
          padding: 6px 11px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: bold;
          display: inline-block;
        }

        .paid {
          color: #237443;
          background: #e5f5e9;
        }

        .partial {
          color: #956719;
          background: #fff3d9;
        }

        .pending {
          color: #b34b43;
          background: #fdebea;
        }

        .record-button {
          background: #e8f2e9;
          color: #285b3d;
          border: none;
          padding: 8px 12px;
          border-radius: 7px;
          cursor: pointer;
          font-weight: bold;
        }

        .record-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .payment-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.4);
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
          z-index: 1000;
        }

        .payment-modal {
          background: white;
          padding: 25px;
          border-radius: 14px;
          width: 100%;
          max-width: 420px;
        }

        .payment-modal h2 {
          color: #214b35;
          margin-top: 0;
        }

        .payment-form {
          display: flex;
          flex-direction: column;
          gap: 13px;
        }

        .payment-form label {
          font-size: 13px;
          font-weight: bold;
        }

        .payment-form input,
        .payment-form select {
          width: 100%;
          box-sizing: border-box;
          margin-top: 6px;
        }

        .modal-actions {
          display: flex;
          gap: 10px;
          margin-top: 8px;
        }

        .cancel-button {
          background: #edf0eb;
          color: #344b39;
          border: none;
          border-radius: 8px;
          padding: 11px 17px;
          cursor: pointer;
        }

        .billing-message {
          padding: 12px;
          margin-bottom: 18px;
          border-radius: 8px;
          background: #edf5ed;
          color: #285b3d;
        }

        .billing-error {
          background: #fff0ed;
          color: #a33e35;
        }

        .empty-state {
          text-align: center;
          padding: 35px;
          color: #788579;
        }

        @media (max-width: 750px) {
          .billing-page {
            padding: 16px;
          }

          .billing-summary {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="billing-header">
        <div>
          <h1>Billing & Payments</h1>
          <p>Manage student bills and payment records.</p>
        </div>
      </div>

      {message && (
        <div className="billing-message">
          {message}
        </div>
      )}

      {error && (
        <div className="billing-message billing-error">
          {error}
        </div>
      )}

      <div className="billing-summary">

        <div className="billing-card">
          <div className="summary-label">Total Billed</div>
          <div className="summary-value">
            {formatCurrency(totalRevenue)}
          </div>
        </div>

        <div className="billing-card">
          <div className="summary-label">Amount Received</div>
          <div className="summary-value">
            {formatCurrency(totalReceived)}
          </div>
        </div>

        <div className="billing-card">
          <div className="summary-label">Pending Amount</div>
          <div className="summary-value">
            {formatCurrency(totalPending)}
          </div>
        </div>

      </div>

      <div className="billing-card" style={{ marginBottom: '25px' }}>
        <h3>Generate Monthly Bills</h3>

        <div className="billing-controls">

          <select
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          >
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                {new Date(2000, i).toLocaleString('en-IN', {
                  month: 'long'
                })}
              </option>
            ))}
          </select>

          <input
            type="number"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            min="2000"
          />

          <button
            className="green-button"
            onClick={generateBills}
            disabled={generating}
          >
            {generating ? 'Generating...' : 'Generate Bills'}
          </button>

        </div>
      </div>

      <div className="billing-card">

        <h3>Student Billing Records</h3>

        <div className="billing-controls">

          <input
            type="text"
            placeholder="Search by student email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Payments</option>
            <option value="Paid">Paid</option>
            <option value="Partially Paid">Partially Paid</option>
            <option value="Pending">Pending</option>
          </select>

          <button
            className="green-button"
            onClick={fetchBills}
          >
            Refresh
          </button>

        </div>

        {loading ? (
          <div className="empty-state">Loading billing records...</div>
        ) : filteredBills.length === 0 ? (
          <div className="empty-state">
            No billing records found.
          </div>
        ) : (

          <div className="table-wrapper">
            <table className="billing-table">

              <thead>
                <tr>
                  <th>Student</th>
                  <th>Billing Period</th>
                  <th>Total Amount</th>
                  <th>Paid</th>
                  <th>Remaining</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredBills.map((bill) => (

                  <tr key={bill.id}>

                    <td>{bill.student_email}</td>

                    <td>
                      {formatDate(bill.billing_period_start)}
                      <br />
                      to {formatDate(bill.billing_period_end)}
                    </td>

                    <td>{formatCurrency(bill.total_amount)}</td>

                    <td>{formatCurrency(bill.amount_paid)}</td>

                    <td>{formatCurrency(bill.remaining_amount)}</td>

                    <td>
                      <span className={`status-badge ${getStatusClass(bill.payment_status)}`}>
                        {bill.payment_status}
                      </span>
                    </td>

                    <td>
                      <button
                        className="record-button"
                        disabled={Number(bill.remaining_amount) <= 0}
                        onClick={() => openPaymentForm(bill)}
                      >
                        Record Payment
                      </button>
                    </td>

                  </tr>

                ))}
              </tbody>

            </table>
          </div>

        )}

      </div>

      {showPaymentForm && selectedBill && (

        <div className="payment-overlay">

          <div className="payment-modal">

            <h2>Record Payment</h2>

            <p>
              Student: {selectedBill.student_email}
            </p>

            <p>
              Remaining: {formatCurrency(selectedBill.remaining_amount)}
            </p>

            <form className="payment-form" onSubmit={recordPayment}>

              <label>
                Payment Amount

                <input
                  type="number"
                  min="0.01"
                  max={selectedBill.remaining_amount}
                  step="0.01"
                  required
                  value={payment.amount}
                  onChange={(e) =>
                    setPayment({
                      ...payment,
                      amount: e.target.value
                    })
                  }
                />
              </label>

              <label>
                Payment Method

                <select
                  value={payment.payment_method}
                  onChange={(e) =>
                    setPayment({
                      ...payment,
                      payment_method: e.target.value,
                      transaction_reference: ''
                    })
                  }
                >
                  <option value="Cash">Cash</option>
                  <option value="UPI">UPI</option>
                </select>
              </label>

              {payment.payment_method === 'UPI' && (

                <label>
                  Transaction Reference

                  <input
                    type="text"
                    required
                    value={payment.transaction_reference}
                    onChange={(e) =>
                      setPayment({
                        ...payment,
                        transaction_reference: e.target.value
                      })
                    }
                  />
                </label>

              )}

              <div className="modal-actions">

                <button type="submit" className="green-button">
                  Save Payment
                </button>

                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => setShowPaymentForm(false)}
                >
                  Cancel
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  )
}

export default BillingPayments