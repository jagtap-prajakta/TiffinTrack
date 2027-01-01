
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import './StudentDashboard.css'
import './StudentBilling.css'

import Logo from '../components/Logo'
import LogoutButton from '../components/LogoutButton'
import { apiRequest } from '../services/api'

// Format amount in Indian Rupees
function formatAmount(amount) {
  return Number(amount || 0).toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2
  })
}

// Format date
function formatDate(date) {
  if (!date) return '-'

  return new Date(date + 'T00:00:00').toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

// Format payment date and time
function formatPaymentDate(date) {
  if (!date) return '-'

  return new Date(date).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function StudentBilling() {
  const [bills, setBills] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const currentUser = JSON.parse(
    localStorage.getItem('currentUser') || 'null'
  )

  const studentName = currentUser
    ? `${currentUser.first_name || ''} ${currentUser.last_name || ''}`.trim()
    : 'Student'

  useEffect(() => {
    async function loadBills() {
      try {
        const token = localStorage.getItem('accessToken')

        const data = await apiRequest(
          '/student/bills/',
          'GET',
          null,
          token
        )

        setBills(data)

      } catch (err) {
        setError(err.message || 'Unable to load billing details.')
      } finally {
        setLoading(false)
      }
    }

    loadBills()
  }, [])

  // Calculate total outstanding amount
  const pendingAmount = bills.reduce((total, bill) => {
    return total + Number(bill.remaining_amount || 0)
  }, 0)

  // Calculate total amount paid
  const paidAmount = bills.reduce((total, bill) => {
    return total + Number(bill.amount_paid || 0)
  }, 0)

  // Calculate total billed amount
  const totalAmount = bills.reduce((total, bill) => {
    return total + Number(bill.total_amount || 0)
  }, 0)

  if (loading) {
    return (
      <div className="dashboard-message">
        Loading your billing details...
      </div>
    )
  }

  if (error) {
    return (
      <div className="dashboard-message dashboard-error">
        {error}
      </div>
    )
  }

  return (
    <div className="student-dashboard">

      {/* Sidebar */}
      <aside className="student-sidebar">

        <Logo />

        <p className="sidebar-heading">STUDENT WORKSPACE</p>

        <nav className="student-nav">
          <Link to="/student-dashboard">
            Overview
          </Link>

          <Link to="/student-meal-plans">
            Meal plans & menu
          </Link>

          <Link to="/student-meal-skips">
            Meal skips
          </Link>

          <Link to="/student-billing" className="active">
            Billing & payments
          </Link>
        </nav>

        <div className="sidebar-help">
          <strong>A little help?</strong>
          <p>Cutoffs, credits and more. We've got you covered.</p>
          <Link to="/student-dashboard">Back to dashboard</Link>
        </div>

        <div className="sidebar-bottom">
          <LogoutButton />
        </div>

      </aside>

      {/* Main Content */}
      <main className="student-main">

        {/* Top Bar */}
        <header className="dashboard-topbar">
          <p>Workspace / Billing & Payments</p>

          <div className="student-profile">
            <span className="student-avatar">
              {studentName
                .split(' ')
                .map(word => word[0])
                .join('')
                .slice(0, 2)
                .toUpperCase()}
            </span>

            <div>
              <strong>{studentName || 'Student'}</strong>
              <small>Student</small>
            </div>
          </div>
        </header>

        <div className="dashboard-body">

          <section className="dashboard-heading">
            <h1>Billing & Payments</h1>
            <p>Track your meal expenses and payment history.</p>
          </section>

          {/* Summary Cards */}
          <section className="summary-cards">

            <div className="summary-card active-plan-card">
              <small>Total billed</small>
              <h2>{formatAmount(totalAmount)}</h2>
              <p>Across all generated bills</p>
            </div>

            <div className="summary-card">
              <small>Total paid</small>
              <h2>{formatAmount(paidAmount)}</h2>
              <p>Payments recorded</p>
            </div>

            <div className="summary-card">
              <small>Pending amount</small>
              <h2>{formatAmount(pendingAmount)}</h2>
              <p>Remaining balance</p>
            </div>

            <div className="summary-card">
              <small>Total bills</small>
              <h2>{bills.length}</h2>
              <p>Generated bills</p>
            </div>

          </section>

          {/* Bill Details */}
          <section className="billing-page-content">

            <div className="dashboard-panel">
              <div className="panel-heading">
                <h2>My Bills</h2>
                <small>{bills.length} bill(s)</small>
              </div>

              {bills.length > 0 ? (
                <div className="student-bills-list">

                  {bills.map(bill => (
                    <div className="student-bill-card" key={bill.id}>

                      <div className="student-bill-heading">
                        <div>
                          <h3>{bill.provider_name}</h3>
                          <small>Bill #{bill.id}</small>
                        </div>

                        <span className={`bill-status ${bill.payment_status.toLowerCase().replace(' ', '-')}`}>
                          {bill.payment_status}
                        </span>
                      </div>

                      <div className="bill-period">
                        <span>Billing period</span>
                        <strong>
                          {formatDate(bill.billing_period_start)}
                          {' - '}
                          {formatDate(bill.billing_period_end)}
                        </strong>
                      </div>

                      <div className="bill-amount-details">

                        <div>
                          <span>Total amount</span>
                          <strong>{formatAmount(bill.total_amount)}</strong>
                        </div>

                        <div>
                          <span>Amount paid</span>
                          <strong>{formatAmount(bill.amount_paid)}</strong>
                        </div>

                        <div>
                          <span>Remaining amount</span>
                          <strong>{formatAmount(bill.remaining_amount)}</strong>
                        </div>

                      </div>

                      {/* Payment History */}
                      <div className="student-payment-history">

                        <h4>Payment History</h4>

                        {bill.payments && bill.payments.length > 0 ? (
                          <div className="payment-table-wrapper">

                            <table className="payment-table">
                              <thead>
                                <tr>
                                  <th>Date</th>
                                  <th>Method</th>
                                  <th>Reference</th>
                                  <th>Amount</th>
                                </tr>
                              </thead>

                              <tbody>
                                {bill.payments.map(payment => (
                                  <tr key={payment.id}>
                                    <td>
                                      {formatPaymentDate(payment.payment_date)}
                                    </td>

                                    <td>{payment.payment_method}</td>

                                    <td>
                                      {payment.transaction_reference || '-'}
                                    </td>

                                    <td>
                                      {formatAmount(payment.amount)}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>

                          </div>
                        ) : (
                          <p className="no-payments">
                            No payments recorded yet.
                          </p>
                        )}

                      </div>

                      <p className="bill-generated-date">
                        Generated on: {formatPaymentDate(bill.generated_at)}
                      </p>

                    </div>
                  ))}

                </div>
              ) : (
                <div className="empty-state">
                  No bills generated yet.
                </div>
              )}

            </div>

          </section>

          <footer className="student-footer">
            TiffinTrack © 2027 | Smart Tiffin Meal Plan and Billing System
          </footer>

        </div>
      </main>
    </div>
  )
}

export default StudentBilling
