
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiRequest } from '../services/api'
import LogoutButton from '../components/LogoutButton'
import './MealPlans.css'
import Logo from '../components/Logo'

function getLocalDate(date) {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
}

function formatDate(value) {
    return new Date(value + 'T00:00:00').toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short'
    })
}

function formatPrice(value) {
    return Number(value || 0).toLocaleString('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    })
}

function MealPlans() {
    const [plans, setPlans] = useState([])
    const [enrollments, setEnrollments] = useState([])
    const [weeklyMenus, setWeeklyMenus] = useState([])
    const [startDate, setStartDate] = useState(getLocalDate(new Date()))

    const [loading, setLoading] = useState(true)
    const [enrollingId, setEnrollingId] = useState(null)
    const [error, setError] = useState('')
    const [message, setMessage] = useState('')

    const currentUser = JSON.parse(
        localStorage.getItem('currentUser') || 'null'
    )

    const studentName = currentUser
        ? `${currentUser.first_name || ''} ${currentUser.last_name || ''}`.trim()
        : 'Student'

    async function loadData() {
        const token = localStorage.getItem('accessToken')

        const [planData, enrollmentData] = await Promise.all([
            apiRequest('/student/meal-plans/', 'GET', null, token),
            apiRequest('/student/enrollments/', 'GET', null, token)
        ])

        setPlans(planData)
        setEnrollments(enrollmentData)

        // Get the dates of the current week, starting Monday
        const today = new Date()
        const monday = new Date(today)
        const day = today.getDay()
        monday.setDate(today.getDate() - (day === 0 ? 6 : day - 1))

        const dates = []

        for (let i = 0; i < 7; i++) {
            const date = new Date(monday)
            date.setDate(monday.getDate() + i)
            dates.push(getLocalDate(date))
        }

        // Fetch each day's menu
        const menuResponses = await Promise.all(
            dates.map(date =>
                apiRequest(
                    `/student/daily-menus/?date=${date}`,
                    'GET',
                    null,
                    token
                )
            )
        )

        setWeeklyMenus(
            dates.map((date, index) => ({
                date,
                menus: menuResponses[index]
            }))
        )
    }

    useEffect(() => {
        async function fetchData() {
            try {
                await loadData()
            } catch (err) {
                setError(err.message || 'Unable to load meal plans.')
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [])

    async function handleEnroll(planId) {
        const token = localStorage.getItem('accessToken')

        setError('')
        setMessage('')

        if (!startDate) {
            setError('Please select a start date.')
            return
        }

        if (startDate < getLocalDate(new Date())) {
            setError('Start date cannot be in the past.')
            return
        }

        const alreadyEnrolled = enrollments.some(enrollment =>
            enrollment.meal_plan === planId &&
            enrollment.status === 'Active' &&
            enrollment.start_date <= startDate &&
            enrollment.end_date >= startDate
        )

        if (alreadyEnrolled) {
            setError('You already have an active enrollment for this plan.')
            return
        }

        const confirmed = window.confirm(
            'Are you sure you want to enroll in this meal plan?'
        )

        if (!confirmed) return

        try {
            setEnrollingId(planId)

            await apiRequest(
                '/student/enrollments/',
                'POST',
                {
                    meal_plan: planId,
                    start_date: startDate
                },
                token
            )

            setMessage('Successfully enrolled in the meal plan!')
            await loadData()

        } catch (err) {
            setError(err.message || 'Enrollment failed.')
        } finally {
            setEnrollingId(null)
        }
    }

    function isCurrentPlan(planId) {
        return enrollments.some(enrollment =>
            enrollment.meal_plan === planId &&
            enrollment.status === 'Active' &&
            enrollment.start_date <= getLocalDate(new Date()) &&
            enrollment.end_date >= getLocalDate(new Date())
        )
    }

    if (loading) {
        return <div className="meal-page-message">Loading meal plans...</div>
    }

    return (
        <div className="meal-page">

            <aside className="meal-sidebar">
                <Logo /><br/>

                <p className="meal-sidebar-heading">STUDENT WORKSPACE</p>

                <nav className="student-nav">
                    <Link to="/student-dashboard#overview">
                        ▦ &nbsp; Overview
                    </Link>

                    <Link to="/student-meal-plans" className="active">
                        ♜ &nbsp; Meal plans & menu
                    </Link>

                    <Link to="/student-meal-skips">
                        ▣ &nbsp; Meal skips
                    </Link>

                    <Link to="/student-dashboard#billing">
                        ▤ &nbsp; Billing & payments
                    </Link>
                </nav>

                <div className="meal-sidebar-help">
                    <strong>A little help?</strong>
                    <p>Cutoffs, credits and more. We've got you covered.</p>
                    <a href="#weekly-menu">Help & support ↗</a>
                </div>

                <LogoutButton />
            </aside>

            <main className="meal-main">

                <header className="meal-topbar">
                    <p>Workspace / Student / Meal plans & menu</p>
                    <div>
                        <strong>{studentName || 'Student'}</strong>
                        <small>Student</small>
                    </div>
                </header>

                <div className="meal-page-content">

                    <section className="meal-page-heading">
                        <h1>Meal plans & menu</h1>
                        <p>Find a plan that fits your routine and your appetite.</p>
                    </section>

                    {error && <div className="meal-alert error-alert">{error}</div>}
                    {message && <div className="meal-alert success-alert">{message}</div>}

                    <section className="plan-date-section">
                        <div>
                            <h2>Choose your start date</h2>
                            <p>Select when you want your meal plan to begin.</p>
                        </div>

                        <input
                            type="date"
                            min={getLocalDate(new Date())}
                            value={startDate}
                            onChange={event => setStartDate(event.target.value)}
                        />
                    </section>

                    <section className="available-plans-section">
                        <div className="section-title">
                            <h2>Available meal plans</h2>
                            <span>{plans.length} plans available</span>
                        </div>

                        {plans.length === 0 ? (
                            <div className="meal-empty-state">
                                No meal plans are available right now.
                            </div>
                        ) : (
                            <div className="meal-plan-grid">

                                {plans.map(plan => (
                                    <article className="meal-plan-card" key={plan.id}>

                                        {isCurrentPlan(plan.id) && (
                                            <span className="current-plan-label">Your active plan</span>
                                        )}

                                        <p className="plan-duration">{plan.duration_type} plan</p>

                                        <h3>{plan.name}</h3>

                                        <p className="plan-provider">{plan.provider_name}</p>

                                        {plan.provider_area && (
                                            <p className="plan-area">{plan.provider_area}</p>
                                        )}

                                        <h2 className="plan-price">
                                            {formatPrice(plan.price)}
                                        </h2>

                                        <p className="plan-description">
                                            {plan.description || 'A convenient meal plan for your daily needs.'}
                                        </p>

                                        <div className="plan-includes">
                                            <strong>Meals included</strong>

                                            <p>
                                                {plan.includes_breakfast ? '✓ Breakfast' : '— Breakfast'}
                                            </p>
                                            <p>
                                                {plan.includes_lunch ? '✓ Lunch' : '— Lunch'}
                                            </p>
                                            <p>
                                                {plan.includes_dinner ? '✓ Dinner' : '— Dinner'}
                                            </p>
                                        </div>

                                        <div className="plan-meal-prices">
                                            {plan.includes_breakfast && (
                                                <p>Breakfast: {formatPrice(plan.breakfast_price)}</p>
                                            )}
                                            {plan.includes_lunch && (
                                                <p>Lunch: {formatPrice(plan.lunch_price)}</p>
                                            )}
                                            {plan.includes_dinner && (
                                                <p>Dinner: {formatPrice(plan.dinner_price)}</p>
                                            )}
                                        </div>

                                        <button
                                            className="choose-plan-button"
                                            disabled={
                                                isCurrentPlan(plan.id) ||
                                                enrollingId !== null
                                            }
                                            onClick={() => handleEnroll(plan.id)}
                                        >
                                            {isCurrentPlan(plan.id)
                                                ? 'Currently enrolled'
                                                : enrollingId === plan.id
                                                    ? 'Processing...'
                                                    : 'Choose this plan'}
                                        </button>

                                    </article>
                                ))}

                            </div>
                        )}
                    </section>

                    <section className="weekly-menu-section" id="weekly-menu">

                        <div className="section-title">
                            <div>
                                <h2>Weekly menu</h2>
                                <p>Explore the meals planned for this week.</p>
                            </div>
                        </div>

                        <div className="weekly-menu-grid">

                            {weeklyMenus.map(day => (
                                <article className="weekly-menu-card" key={day.date}>

                                    <h3>{new Date(day.date + 'T00:00:00')
                                        .toLocaleDateString('en-IN', { weekday: 'long' })}</h3>

                                    <small>{formatDate(day.date)}</small>

                                    {day.menus.length === 0 ? (
                                        <p className="no-menu-text">No menu published</p>
                                    ) : (
                                        day.menus.map((menu, index) => (
                                            <div className="weekly-menu-details" key={menu.id || index}>
                                                {menu.breakfast_available && (
                                                    <p>
                                                        <strong>Breakfast:</strong> {menu.breakfast_menu || 'Not specified'}
                                                    </p>
                                                )}
                                                {menu.lunch_available && (
                                                    <p>
                                                        <strong>Lunch:</strong> {menu.lunch_menu || 'Not specified'}
                                                    </p>
                                                )}
                                                {menu.dinner_available && (
                                                    <p>
                                                        <strong>Dinner:</strong> {menu.dinner_menu || 'Not specified'}
                                                    </p>
                                                )}
                                            </div>
                                        ))
                                    )}

                                </article>
                            ))}

                        </div>
                    </section>

                    <footer className="meal-page-footer">
                        TiffinTrack © 2027 | Smart Tiffin Meal Plan and Billing System
                    </footer>

                </div>
            </main>
        </div>
    )
}

export default MealPlans
