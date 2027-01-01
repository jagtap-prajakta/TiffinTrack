
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import './StudentDashboard.css'
import './StudentMealSkips.css'

import Logo from '../components/Logo'
import LogoutButton from '../components/LogoutButton'
import { apiRequest } from '../services/api'

// Get today's date
function getToday() {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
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

function StudentMealSkips() {
  const [meals, setMeals] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [skipLoadingId, setSkipLoadingId] = useState(null)

  const today = getToday()

  const currentUser = JSON.parse(
    localStorage.getItem('currentUser') || 'null'
  )

  const studentName = currentUser
    ? `${currentUser.first_name || ''} ${currentUser.last_name || ''}`.trim()
    : 'Student'

  // Load student's meals
  useEffect(() => {
    let ignore = false

    async function loadMeals() {
      try {
        const token = localStorage.getItem('accessToken')

        const mealData = await apiRequest(
          '/student/my-meals/',
          'GET',
          null,
          token
        )

        if (!ignore) {
          setMeals(mealData)
        }

      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Unable to load your meals.')
        }

      } finally {
        if (!ignore) {
          setLoading(false)
        }
      }
    }

    loadMeals()

    return () => {
      ignore = true
    }
  }, [])

  // Skip a scheduled meal
  async function handleSkip(meal) {
    const confirmed = window.confirm(
      `Are you sure you want to skip ${meal.meal_type} on ${formatDate(meal.date)}?`
    )

    if (!confirmed) return

    try {
      setSkipLoadingId(meal.id)
      setMessage('')
      setError('')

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
      setMessage('Meal skipped successfully.')

    } catch (err) {
      setMessage(err.message || 'Unable to skip this meal.')

    } finally {
      setSkipLoadingId(null)
    }
  }

  // Show meals from today onwards
  const upcomingMeals = meals
    .filter(meal => meal.date >= today)
    .sort((a, b) => {
      return a.date.localeCompare(b.date)
    })

  if (loading) {
    return <div className="dashboard-message">Loading your meals...</div>
  }

  return (
    <div className="student-dashboard">

      {/* Sidebar */}
      <aside className="student-sidebar">

        <Logo />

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
          <Link to="/student-dashboard">Back to overview</Link>
        </div>

        <div className="sidebar-bottom">
          <LogoutButton />
        </div>

      </aside>

      {/* Main Content */}
      <main className="student-main">

        <header className="dashboard-topbar">
          <p>Workspace &nbsp;/&nbsp; Meal Skips</p>

          <div className="student-profile">
            <span className="student-avatar">
              {studentName.split(' ').map(word => word[0]).join('').slice(0, 2).toUpperCase()}
            </span>

            <div>
              <strong>{studentName || 'Student'}</strong>
              <small>Student</small>
            </div>
          </div>
        </header>

        <div className="dashboard-body">

          <section className="dashboard-heading">
            <h1>Meal Skips</h1>
            <p>Manage your upcoming meals and submit skip requests.</p>
          </section>

          <div className="meal-skip-information">
            <h3>Before you skip a meal</h3>
            <p>
              Submit your meal skip before the provider's cutoff time.
              Requests that do not meet the cutoff rules may be rejected.
            </p>
          </div>

          {message && (
            <p className="meal-skip-message" role="status">
              {message}
            </p>
          )}

          {error && (
            <p className="dashboard-error">{error}</p>
          )}

          <section className="dashboard-panel meal-skip-table-panel">

            <div className="panel-heading">
              <h2>Your upcoming meals</h2>
              <small>{upcomingMeals.length} meal(s)</small>
            </div>

            {upcomingMeals.length > 0 ? (
              <div className="upcoming-table-wrapper">

                <table className="upcoming-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Meal</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {upcomingMeals.map(meal => (
                      <tr key={meal.id}>
                        <td>{formatDate(meal.date)}</td>
                        <td>{meal.meal_type}</td>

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
                              {skipLoadingId === meal.id
                                ? 'Processing...'
                                : 'Skip meal'}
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
                No upcoming meals are available.
              </div>
            )}

          </section>

          <footer className="student-footer">
            TiffinTrack © 2027 | Smart Tiffin Meal Plan and Billing System
          </footer>

        </div>
      </main>
    </div>
  )
}

export default StudentMealSkips
