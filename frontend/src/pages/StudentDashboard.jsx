
import { useState } from 'react'
import { Link } from 'react-router-dom'
import './StudentDashboard.css'
import LogoutButton from '../components/LogoutButton'

function StudentDashboard() {

  // Get the currently logged-in student
  const currentUser = JSON.parse(localStorage.getItem('currentUser'))
  const studentName = currentUser ? currentUser.name : 'Student'
  const providerName = 'ABC Tiffin Services'

  // Sample meal information
  const [mealSkipped, setMealSkipped] = useState(false)

  function handleSkipMeal() {
    if (mealSkipped) {
      setMealSkipped(false)
      alert('Meal skip cancelled (demo only).')
    } else {
      setMealSkipped(true)
      alert('Meal skip requested (demo only).')
    }
  }

  return (
    <div className="student-dashboard">

      {/* Sidebar */}
      <aside className="student-sidebar">

        <h2 className="student-logo">TiffinTrack</h2>

        <p className="sidebar-heading">STUDENT MENU</p>

        <nav className="student-nav">
          <a href="#overview" className="active">🏠 Dashboard</a>
          <a href="#meal-plan">🍱 My Meal Plan</a>
          <a href="#today-menu">📋 Today's Menu</a>
          <a href="#billing">💳 My Bills</a>
          <a href="#payments">💰 Payment History</a>
          <a href="#notifications">🔔 Notifications</a>
        </nav>

        <div className="sidebar-bottom">
          <Link to="/">← Back to Home</Link>
        </div>

      </aside>

      {/* Main Dashboard */}
      <main className="student-main">

        {/* Welcome Section */}
        <header className="dashboard-header" id="overview">
          <div>
            <h1>Welcome, {studentName}!</h1>
            <p>Here is your meal management overview.</p>
          </div>

          <div className="student-profile">
            <span>👤</span>
            <div>
              <strong>{studentName}</strong>
              <small>Student</small>
            </div>
          </div>

          <LogoutButton />
        </header>

        {/* Summary Cards */}
        <section className="summary-cards">

          <div className="summary-card">
            <span className="summary-icon">🍱</span>
            <p>Active Meal Plan</p>
            <h2>Monthly Plan</h2>
            <small>{providerName}</small>
          </div>

          <div className="summary-card">
            <span className="summary-icon">🍽️</span>
            <p>Meals This Month</p>
            <h2>24</h2>
            <small>Meals taken (sample data)</small>
          </div>

          <div className="summary-card">
            <span className="summary-icon">💳</span>
            <p>Pending Bill</p>
            <h2>₹1,200</h2>
            <small>Sample pending amount</small>
          </div>

        </section>

        {/* Meal Plan and Today's Menu */}
        <section className="dashboard-content">

          <div className="dashboard-panel" id="meal-plan">
            <h2>My Meal Plan</h2>

            <div className="meal-plan-details">
              <p><strong>Plan:</strong> Monthly Plan</p>
              <p><strong>Provider:</strong> {providerName}</p>
              <p><strong>Meals:</strong> Lunch and Dinner</p>
              <p><strong>Status:</strong> <span className="status-active">Active</span></p>
            </div>
          </div>

          <div className="dashboard-panel" id="today-menu">
            <h2>Today's Menu</h2>

            <div className="menu-item">
              <span>🌞 Lunch</span>
              <p>Chapati, Rice, Dal and Vegetable</p>
            </div>

            <div className="menu-item">
              <span>🌙 Dinner</span>
              <p>Chapati, Pulao and Paneer Curry</p>
            </div>

            <button
              className="skip-meal-button"
              onClick={handleSkipMeal}
            >
              {mealSkipped ? 'Cancel Meal Skip' : 'Skip Today’s Meal'}
            </button>

            <small className="demo-note">
              Demo only. Actual skip requests will be connected to the backend later.
            </small>
          </div>

        </section>

        {/* Billing Section */}
        <section className="dashboard-panel billing-panel" id="billing">
          <h2>Billing Summary</h2>

          <div className="billing-details">
            <div>
              <p>Total Bill</p>
              <h3>₹3,000</h3>
            </div>

            <div>
              <p>Amount Paid</p>
              <h3>₹1,800</h3>
            </div>

            <div>
              <p>Pending Amount</p>
              <h3 className="pending-amount">₹1,200</h3>
            </div>
          </div>
        </section>

        <footer className="student-footer">
          TiffinTrack © 2026 | Smart Tiffin Meal Plan and Billing System
        </footer>

      </main>
    </div>
  )
}

export default StudentDashboard
