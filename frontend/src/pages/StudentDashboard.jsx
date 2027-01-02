
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import './StudentDashboard.css'
import LogoutButton from '../components/LogoutButton'
import { apiRequest } from '../services/api'
import Logo from '../components/Logo'
import NotificationBell from '../components/NotificationBell'

// Get today's date in YYYY-MM-DD format
function getToday() {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

// Display greeting according to current time
function getGreeting() {
  const hour = new Date().getHours()

  if (hour < 12) {
    return 'Good morning'
  } else if (hour < 17) {
    return 'Good afternoon'
  } else {
    return 'Good evening'
  }
}

// Format amount in Indian Rupees
function formatAmount(amount) {
  return Number(amount || 0).toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  })
}

// Format date for display
function formatDate(date) {
  if (!date) return '-'

  return new Date(date + 'T00:00:00').toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

function StudentDashboard() {
  const [enrollments, setEnrollments] = useState([])
  const [meals, setMeals] = useState([])
  const [dailyMenus, setDailyMenus] = useState([])
  const [bills, setBills] = useState([])
  const [skipLoadingId, setSkipLoadingId] = useState(null)
  const [skipMessage, setSkipMessage] = useState('')

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const today = getToday()

  async function handleSkip(meal) {
    const confirmed = window.confirm(
      `Are you sure you want to skip ${meal.meal_type} on ${formatDate(meal.date)}?`
    )

    if (!confirmed) return

    try {
      setSkipLoadingId(meal.id)
      setSkipMessage('')

      const token = localStorage.getItem('accessToken')

      await apiRequest(
        `/student/my-meals/${meal.id}/skip/`,
        'POST',
        null,
        token
      )

      const updatedMeals = await apiRequest(
        '/student/my-meals/',
        'GET',
        null,
        token
      )

      setMeals(updatedMeals)
      setSkipMessage('Meal skipped successfully.')

    } catch (err) {
      setSkipMessage(err.message || 'Unable to skip this meal.')
    } finally {
      setSkipLoadingId(null)
    }
}

  const currentUser = JSON.parse(
    localStorage.getItem('currentUser') || 'null'
  )

  const studentName = currentUser
    ? `${currentUser.first_name || ''} ${currentUser.last_name || ''}`.trim()
    : 'Student'

  useEffect(() => {
    async function loadDashboard() {
      try {
        const token = localStorage.getItem('accessToken')

        const [
          enrollmentData,
          mealData,
          menuData,
          billData
        ] = await Promise.all([
          apiRequest('/student/enrollments/', 'GET', null, token),
          apiRequest('/student/my-meals/', 'GET', null, token),
          apiRequest(`/student/daily-menus/?date=${today}`, 'GET', null, token),
          apiRequest('/student/bills/', 'GET', null, token)
        ])

        setEnrollments(enrollmentData)
        setMeals(mealData)
        setDailyMenus(menuData)
        setBills(billData)

      } catch (err) {
        setError(err.message || 'Unable to load dashboard data.')
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [today])

  // Find the active meal plan
  const activeEnrollment = enrollments.find(
    enrollment => enrollment.status === 'Active'
  )

  // Get this month's meals
  const currentMonthMeals = meals.filter(meal => {
    return meal.date.substring(0, 7) === today.substring(0, 7)
  })

  const mealsConsumed = currentMonthMeals.filter(
    meal => meal.status === 'Served'
  ).length

  const mealsSkipped = currentMonthMeals.filter(
    meal => meal.status === 'Skipped'
  ).length

  // Calculate pending bill amount
  const pendingAmount = bills.reduce((total, bill) => {
    return total + Number(bill.remaining_amount || 0)
  }, 0)

  // Get upcoming meals
  const upcomingMeals = meals
    .filter(meal => meal.date > today)
    .sort((a, b) => {
      return a.date.localeCompare(b.date)
    })
    .slice(0, 5)

  // Today's menu for the active provider
  const todaysMenu = dailyMenus.length > 0
  ? dailyMenus[0]
  : null

  if (loading) {
    return <div className="dashboard-message">Loading your dashboard...</div>
  }

  if (error) {
    return <div className="dashboard-message dashboard-error">{error}</div>
  }

  return (
    <div className="student-dashboard">

      {/* Sidebar */}
      <aside className="student-sidebar">

        <Logo/>

        <p className="sidebar-heading">STUDENT WORKSPACE</p>


        <nav className="student-nav">
          <Link to="/student-dashboard">
            ▦ &nbsp; Overview
          </Link>

          <Link to="/student-meal-plans">
            ♜ &nbsp; Meal plans & menu
          </Link>

          <Link to="/student-meal-skips">
            ▣ &nbsp; Meal skips
          </Link>

          <Link to="/student-billing">
            ▤ &nbsp; Billing & payments
          </Link>
        </nav>


        <div className="sidebar-help">
          <strong>A little help?</strong>
          <p>Cutoffs, credits and more. We've got you covered.</p>
          <a href="#help">Help & support ↗</a>
        </div>

        <div className="sidebar-bottom">
          <LogoutButton />
        </div>

      </aside>

      {/* Main Dashboard */}
      <main className="student-main">

        {/* Top Bar */}
        <header className="dashboard-topbar">
          <p>Workspace &nbsp;/&nbsp; Student</p>
          <div className="student-profile">
            <NotificationBell />
            <span className="student-avatar">
              {studentName.split(' ').map(word => word[0]).join('').slice(0, 2).toUpperCase()}
              </span>
              <div>
                <strong>{studentName || 'Student'}</strong>
                <small>Student</small>
              </div>
            </div>
          </header>

        {/* Dashboard Content */}
        <div className="dashboard-body">

          <section className="dashboard-heading" id="overview">
            <h1>{getGreeting()}, {studentName || 'Student'}</h1>
            <p>A little less planning. A lot more peace of mind.</p>
          </section>

          {/* Summary Cards */}
          <section className="summary-cards">

            <div className="summary-card active-plan-card">
              <small>Active meal plan</small>
              <h2>{activeEnrollment?.plan_name || 'No active plan'}</h2>
              <p>
                {activeEnrollment
                  ? activeEnrollment.provider_name
                  : 'Choose a meal plan to get started'}
              </p>
            </div>

            <div className="summary-card">
              <small>Meals consumed</small>
              <h2>{mealsConsumed}</h2>
              <p>Meals served this month</p>
            </div>

            <div className="summary-card">
              <small>Meals skipped</small>
              <h2>{mealsSkipped} meals</h2>
              <p>Skipped this month</p>
            </div>

            <div className="summary-card">
              <small>Pending bill</small>
              <h2>{formatAmount(pendingAmount)}</h2>
              <p>
                {bills.length > 0
                  ? `${bills.length} bill(s)`
                  : 'No bills generated yet'}
              </p>
            </div>

          </section>

          {/* Today's Menu and Meal Skip Panel */}
          <section className="dashboard-content">

            <div className="dashboard-panel today-menu-panel">
              <div className="panel-heading">
                <h2>Today's menu</h2>
                <small>{formatDate(today)}</small>
              </div>

              {todaysMenu ? (
                <>
                  {[
                    {
                      type: 'Breakfast',
                      available: todaysMenu.breakfast_available,
                      menu: todaysMenu.breakfast_menu
                    },
                    {
                      type: 'Lunch',
                      available: todaysMenu.lunch_available,
                      menu: todaysMenu.lunch_menu
                    },
                    {
                      type: 'Dinner',
                      available: todaysMenu.dinner_available,
                      menu: todaysMenu.dinner_menu
                    }
                  ].map(item => (
                    <div className="today-menu-item" key={item.type}>
                      <div>
                        <small>{item.type}</small>
                        <p>
                          {item.available
                            ? item.menu || 'Menu details not provided'
                            : 'Not available today'}
                        </p>
                      </div>

                      <span className={item.available ? 'available' : 'unavailable'}>
                        {item.available ? 'Available' : 'Unavailable'}
                      </span>
                    </div>
                  ))}

                  <p className="menu-provider">
                    {activeEnrollment?.provider_name || ''}
                  </p>
                </>
              ) : (
                <div className="empty-state">
                  No menu has been published for today.
                </div>
              )}
            </div>

            <div className="dashboard-panel skip-panel" >
              <h2>Make your plan work for you.</h2>
              <p>
                Away tomorrow? Submit your meal skip before the provider's
                cutoff time.
              </p>

              <Link to="/student-meal-skips" className="dashboard-action-button">
                Manage meal skips →
              </Link>

              <Link to="/student-billing" className="secondary-dashboard-link">
                View my bill
              </Link>
            </div>

          </section>

          {/* Upcoming Meals and Kitchen Details */}
          <section className="dashboard-content lower-dashboard-content">

            <div className="dashboard-panel upcoming-panel" id="meal-skips">
              <h2>Coming up next</h2>

              {skipMessage && (
                <p role="status">{skipMessage}</p>
              )}

              {upcomingMeals.length > 0 ? (
                <div className="upcoming-table-wrapper">
                  <table className="upcoming-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Meal</th>
                        <th>Menu</th>
                        <th>Skip cutoff</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {upcomingMeals.map(meal => (
                        <tr key={meal.id}>
                          <td>{formatDate(meal.date)}</td>
                          <td>{meal.meal_type}</td>
                          <td>—</td>
                          <td>
                            {meal.skip_cutoff_time
                            ? `${meal.skip_cutoff_time} (previous day)`
                            : '—'}
                          </td>
                          <td>
                            <span className="meal-status">
                              {meal.status}
                            </span>
                          </td>
                          <td>
                            {meal.status === 'Scheduled' ? (
                              <button
                                type="button"
                                className="dashboard-action-button"
                                disabled={skipLoadingId === meal.id}
                                onClick={() => handleSkip(meal)}
                              >
                                {skipLoadingId === meal.id ? 'Processing...' : 'Skip meal'}
                              </button>
                            ) : (
                              meal.status
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="empty-state">
                  No upcoming meals are available yet.
                </div>
              )}
            </div>

            <div className="dashboard-panel kitchen-panel">
              <h2>Your kitchen</h2>

              {activeEnrollment ? (
                <>
                  <h3>{activeEnrollment.provider_name}</h3>
                  <div className="kitchen-detail">
                    <span>Plan</span>
                    <strong>{activeEnrollment.plan_name}</strong>
                  </div>

                  <div className="kitchen-detail">
                    <span>Plan period</span>
                    <strong>
                      {formatDate(activeEnrollment.start_date)} –{' '}
                      {formatDate(activeEnrollment.end_date)}
                    </strong>
                  </div>

                  <div className="kitchen-detail">
                    <span>Status</span>
                    <strong className="kitchen-active">Active</strong>
                  </div>
                </>
              ) : (
                <div className="empty-state">
                  You don't have an active meal plan.
                </div>
              )}
            </div>

          </section>

          {/* Billing and Payments */}
          <section className="dashboard-content billing-content">
            <div className="dashboard-panel billing-panel" id="billing">
              <div className="panel-heading">
                <h2>Billing & Payments</h2>
                <small>Your payment details</small>
              </div>

              {bills.length > 0 ? (
                <div className="billing-list">
                  {bills.map(bill => (
                    <div className="billing-item" key={bill.id}>
                      <h3>{bill.provider_name}</h3>

                      <div className="kitchen-detail">
                        <span>Billing period</span>
                        <strong>
                          {formatDate(bill.billing_period_start)} -{' '}
                          {formatDate(bill.billing_period_end)}
                        </strong>
                      </div>

                      <div className="kitchen-detail">
                        <span>Total amount</span>
                        <strong>{formatAmount(bill.total_amount)}</strong>
                      </div>

                      <div className="kitchen-detail">
                        <span>Amount paid</span>
                        <strong>{formatAmount(bill.amount_paid)}</strong>
                      </div>

                      <div className="kitchen-detail">
                        <span>Remaining amount</span>
                        <strong>{formatAmount(bill.remaining_amount)}</strong>
                      </div>

                      <div className="kitchen-detail">
                        <span>Payment status</span>
                        <strong>{bill.payment_status}</strong>
                      </div>

                      {bill.payments?.length > 0 && (
                        <div>
                          <h4>Payment history</h4>
                          {bill.payments.map(payment => (
                            <p key={payment.id}>
                              {formatAmount(payment.amount)} - {payment.payment_method}
                            </p>
                          ))}
                        </div>
                      )}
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

export default StudentDashboard
