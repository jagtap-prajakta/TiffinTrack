import { useEffect, useState } from 'react'
import api from '../services/api'

function BillingPayments() {
  const [bills, setBills] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  const [month, setMonth] = useState(new Date().getMonth() + 1)
  const [year, setYear] = useState(new Date().getFullYear())

  const [showPaymentForm, setShowPaymentForm] = useState(false)
  const [selectedBill, setSelectedBill] = useState(null)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  const [payment, setPayment] = useState({
    amount: '',
    payment_method: 'Cash',
    transaction_reference: ''
  })

  useEffect(() => {
    fetchBills()
  }, [])

  const fetchBills = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/provider/bills/')

      const data = response.data

      setBills(Array.isArray(data) ? data : data.results || [])
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to load billing records.'
      )
    } finally {
      setLoading(false)
    }
  }

  const totalBilled = bills.reduce(
    (sum, bill) => sum + Number(bill.total_amount || 0),
    0
  )

  const totalReceived = bills.reduce(
    (sum, bill) => sum + Number(bill.amount_paid || 0),
    0
  )

  const totalAdvance = bills.reduce(
    (sum, bill) => sum + Number(bill.advance_applied || 0),
    0
  )

  const totalPending = bills.reduce(
    (sum, bill) => sum + Number(bill.remaining_amount || 0),
    0
  )

  const filteredBills = bills.filter((bill) => {
    const student = (
      bill.student_name ||
      bill.student_email ||
      ''
    ).toLowerCase()

    const matchesSearch = student.includes(search.toLowerCase())

    const matchesStatus =
      statusFilter === 'All' ||
      bill.payment_status === statusFilter

    return matchesSearch && matchesStatus
  })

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

  const openPaymentForm = (bill) => {
    setSelectedBill(bill)

    setPayment({
      amount: bill.remaining_amount || '',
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
      setSaving(true)
      setMessage('')

      await api.post(
        `/provider/bills/${selectedBill.id}/payments/`,
        payment
      )

      setMessage('Payment recorded successfully.')
      setShowPaymentForm(false)

      await fetchBills()
    } catch (err) {
      setMessage(
        err.response?.data?.detail ||
        'Unable to record payment.'
      )
    } finally {
      setSaving(false)
    }
  }

  const generateBills = async () => {
    try {
      setSaving(true)
      setMessage('')

      await api.post('/provider/bills/generate/', {
        month: Number(month),
        year: Number(year)
      })

      setMessage('Monthly bills generated successfully.')

      await fetchBills()
    } catch (err) {
      setMessage(
        err.response?.data?.detail ||
        'Unable to generate monthly bills.'
      )
    } finally {
      setSaving(false)
    }
  }

  const getStatusClass = (status) => {
    if (status === 'Paid') return 'billing-paid'
    if (status === 'Partially Paid') return 'billing-partial'
    return 'billing-pending'
  }

  return (
    <div className="provider-billing">

      <style>{`
        .provider-billing {
          width: 100%;
          color: #244b3b;
        }

        .billing-heading {
          margin-bottom: 21px;
        }

        .billing-heading h1 {
          font-size: 22px;
          margin: 0 0 6px;
          font-weight: 600;
        }

        .billing-heading p {
          font-size: 11px;
          color: #89948c;
          margin: 0;
        }

        .billing-summary {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 13px;
          margin-bottom: 17px;
        }

        .billing-stat {
          background: white;
          border-radius: 11px;
          padding: 17px;
          min-height: 85px;
        }

        .billing-stat-label {
          font-size: 10px;
          color: #89948c;
          margin-bottom: 11px;
        }

        .billing-stat-value {
          font-size: 20px;
          font-weight: 600;
          color: #244b3b;
        }

        .billing-stat-note {
          color: #89948c;
          font-size: 9px;
          margin-top: 7px;
        }

        .billing-card {
          background: #ffffff;
          padding: 19px;
          border-radius: 11px;
          margin-bottom: 16px;
        }

        .billing-card-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-bottom: 17px;
        }

        .billing-card-heading h2 {
          margin: 0;
          font-size: 14px;
          font-weight: 600;
        }

        .billing-card-heading span {
          color: #89948c;
          font-size: 9px;
        }

        .billing-generate-row {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 11px;
        }

        .billing-generate-row label {
          font-size: 10px;
          color: #78877e;
        }

        .billing-input,
        .billing-select {
          background: #f5f6f1;
          border: 1px solid #e8ebe5;
          border-radius: 7px;
          padding: 10px 12px;
          color: #244b3b;
          font-size: 10px;
          outline: none;
        }

        .billing-button {
          background: #18513e;
          color: white;
          border: none;
          border-radius: 7px;
          padding: 11px 17px;
          font-size: 10px;
          font-weight: 600;
          cursor: pointer;
        }

        .billing-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .billing-search-row {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 16px;
        }

        .billing-search {
          flex: 1;
          min-width: 180px;
        }

        .billing-table-wrapper {
          width: 100%;
          overflow-x: auto;
        }

        .billing-table {
          width: 100%;
          min-width: 720px;
          border-collapse: collapse;
        }

        .billing-table th {
          text-align: left;
          padding: 12px 9px;
          color: #829087;
          font-size: 9px;
          font-weight: 500;
          background: #f5f6f1;
        }

        .billing-table td {
          padding: 13px 9px;
          border-bottom: 1px solid #edf0eb;
          font-size: 10px;
          color: #40574a;
        }

        .billing-student {
          font-weight: 600;
          color: #244b3b;
        }

        .billing-paid,
        .billing-pending,
        .billing-partial {
          display: inline-block;
          padding: 6px 10px;
          border-radius: 20px;
          font-size: 8px;
          font-weight: 600;
        }

        .billing-paid {
          background: #e8f2e9;
          color: #18513e;
        }

        .billing-pending {
          background: #f9ece7;
          color: #a35c47;
        }

        .billing-partial {
          background: #fff2db;
          color: #98712c;
        }

        .billing-action {
          background: #eaf2e9;
          color: #18513e;
          border: none;
          border-radius: 6px;
          padding: 7px 10px;
          cursor: pointer;
          font-size: 9px;
        }

        .billing-empty {
          text-align: center;
          color: #89948c;
          padding: 25px !important;
        }

        .billing-message {
          padding: 11px 14px;
          background: #e8f2e9;
          color: #18513e;
          border-radius: 7px;
          margin-bottom: 14px;
          font-size: 10px;
        }

        .billing-error {
          background: #f9ece7;
          color: #a35c47;
        }

        .billing-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.4);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          z-index: 1000;
        }

        .billing-modal {
          background: white;
          width: 100%;
          max-width: 400px;
          padding: 24px;
          border-radius: 12px;
        }

        .billing-modal h2 {
          font-size: 17px;
          margin: 0 0 15px;
        }

        .billing-modal label {
          display: block;
          font-size: 10px;
          font-weight: 600;
          margin-bottom: 14px;
        }

        .billing-modal input,
        .billing-modal select {
          display: block;
          width: 100%;
          margin-top: 7px;
          padding: 11px;
          border: 1px solid #e8ebe5;
          background: #f5f6f1;
          border-radius: 7px;
          box-sizing: border-box;
        }

        .billing-modal-actions {
          display: flex;
          gap: 10px;
          margin-top: 17px;
        }

        .billing-cancel {
          border: none;
          background: #edf0eb;
          color: #40574a;
          padding: 11px 16px;
          border-radius: 7px;
          cursor: pointer;
        }

        @media (max-width: 950px) {
          .billing-summary {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 500px) {
          .billing-summary {
            grid-template-columns: 1fr;
          }

          .billing-card {
            padding: 14px;
          }

          .billing-generate-row > * {
            width: 100%;
          }
        }
      `}</style>

      {/* PAGE HEADING */}
      <div className="billing-heading">
        <h1>Billing & payments</h1>
        <p>
          Keep track of student bills, collections and outstanding balances.
        </p>
      </div>

      {error && (
        <div className="billing-message billing-error">
          {error}
        </div>
      )}

      {message && (
        <div className="billing-message">
          {message}
        </div>
      )}

      {/* FOUR SUMMARY CARDS */}
      <div className="billing-summary">

        <div className="billing-stat">
          <div className="billing-stat-label">Total billed</div>
          <div className="billing-stat-value">
            {formatCurrency(totalBilled)}
          </div>
          <div className="billing-stat-note">
            Total generated bills
          </div>
        </div>

        <div className="billing-stat">
          <div className="billing-stat-label">Payments received</div>
          <div className="billing-stat-value">
            {formatCurrency(totalReceived)}
          </div>
          <div className="billing-stat-note">
            Amount collected
          </div>
        </div>

        <div className="billing-stat">
          <div className="billing-stat-label">Advance applied</div>
          <div className="billing-stat-value">
            {formatCurrency(totalAdvance)}
          </div>
          <div className="billing-stat-note">
            Student advance adjusted
          </div>
        </div>

        <div className="billing-stat">
          <div className="billing-stat-label">Pending amount</div>
          <div className="billing-stat-value">
            {formatCurrency(totalPending)}
          </div>
          <div className="billing-stat-note">
            Outstanding balance
          </div>
        </div>

      </div>

      {/* MONTHLY BILL GENERATION */}
      <div className="billing-card">

        <div className="billing-card-heading">
          <h2>Monthly billing</h2>
          <span>Generate student bills</span>
        </div>

        <div className="billing-generate-row">

          <label>Select month</label>

          <select
            className="billing-select"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          >
            {Array.from({ length: 12 }, (_, index) => (
              <option key={index + 1} value={index + 1}>
                {new Date(2000, index).toLocaleString('en-IN', {
                  month: 'long'
                })}
              </option>
            ))}
          </select>

          <label>Select year</label>

          <input
            className="billing-input"
            type="number"
            min="2000"
            value={year}
            onChange={(e) => setYear(e.target.value)}
          />

          <button
            className="billing-button"
            onClick={generateBills}
            disabled={saving}
          >
            {saving ? 'Please wait...' : 'Generate bills'}
          </button>

        </div>

      </div>

      {/* STUDENT BILLING RECORDS */}
      <div className="billing-card">

        <div className="billing-card-heading">
          <h2>Student billing records</h2>
          <span>{filteredBills.length} records</span>
        </div>

        <div className="billing-search-row">

          <input
            className="billing-input billing-search"
            type="text"
            placeholder="Search student..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="billing-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All payments</option>
            <option value="Paid">Paid</option>
            <option value="Partially Paid">Partially Paid</option>
            <option value="Pending">Pending</option>
          </select>

          <button
            className="billing-button"
            onClick={fetchBills}
          >
            Refresh
          </button>

        </div>

        <div className="billing-table-wrapper">

          <table className="billing-table">

            <thead>
              <tr>
                <th>STUDENT</th>
                <th>BILL PERIOD</th>
                <th>TOTAL</th>
                <th>PAID</th>
                <th>ADVANCE</th>
                <th>REMAINING</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (

                <tr>
                  <td colSpan="8" className="billing-empty">
                    Loading billing records...
                  </td>
                </tr>

              ) : filteredBills.length === 0 ? (

                <tr>
                  <td colSpan="8" className="billing-empty">
                    No billing records found.
                  </td>
                </tr>

              ) : (

                filteredBills.map((bill) => (

                  <tr key={bill.id}>

                    <td className="billing-student">
                      {bill.student_name ||
                        bill.student_email ||
                        '-'}
                    </td>

                    <td>
                      {formatDate(bill.billing_period_start)}
                      {' - '}
                      {formatDate(bill.billing_period_end)}
                    </td>

                    <td>{formatCurrency(bill.total_amount)}</td>

                    <td>{formatCurrency(bill.amount_paid)}</td>

                    <td>{formatCurrency(bill.advance_applied)}</td>

                    <td>{formatCurrency(bill.remaining_amount)}</td>

                    <td>
                      <span className={getStatusClass(bill.payment_status)}>
                        {bill.payment_status || 'Pending'}
                      </span>
                    </td>

                    <td>
                      <button
                        className="billing-action"
                        disabled={Number(bill.remaining_amount) <= 0}
                        onClick={() => openPaymentForm(bill)}
                      >
                        Record payment
                      </button>
                    </td>

                  </tr>

                ))

              )}

            </tbody>

          </table>

        </div>

      </div>

      {/* RECORD PAYMENT MODAL */}
      {showPaymentForm && selectedBill && (

        <div className="billing-overlay">

          <div className="billing-modal">

            <h2>Record payment</h2>

            <p style={{ fontSize: '11px', color: '#89948c' }}>
              {selectedBill.student_name ||
                selectedBill.student_email}
            </p>

            <form onSubmit={recordPayment}>

              <label>
                Amount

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
                Payment method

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
                  Transaction reference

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

              <div className="billing-modal-actions">

                <button
                  type="submit"
                  className="billing-button"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save payment'}
                </button>

                <button
                  type="button"
                  className="billing-cancel"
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