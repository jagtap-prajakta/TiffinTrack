
import { useEffect, useState } from 'react'
import { apiRequest } from '../services/api'
import LogoutButton from '../components/LogoutButton'
import Logo from '../components/Logo'
import './ProviderDashboard.css'
import NotificationBell from '../components/NotificationBell'

function ProviderDashboard() {

  const token = localStorage.getItem('accessToken')

  const [profile, setProfile] = useState(null)
  const [meals, setMeals] = useState([])
  const [plans, setPlans] = useState([])
  const [dailyMenus, setDailyMenus] = useState([])
  const [weeklyMenus, setWeeklyMenus] = useState([])
  const [holidays, setHolidays] = useState([])
  const [requests, setRequests] = useState([])
  const [bills, setBills] = useState([])

  const [activeSection, setActiveSection] = useState('Dashboard')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [holidayDate, setHolidayDate] = useState('')

  const [editingMenuId, setEditingMenuId] = useState(null)
  const [editingWeeklyMenuId, setEditingWeeklyMenuId] = useState(null)
  const [editingPlanId, setEditingPlanId] = useState(null)

  const emptyMenu = {
    date: '',
    breakfast_available: true,
    breakfast_menu: '',
    lunch_available: true,
    lunch_menu: '',
    dinner_available: true,
    dinner_menu: ''
  }
  const emptyWeeklyMenu = {
    weekday: '0',
    breakfast_available: true,
    breakfast_menu: '',
    lunch_available: true,
    lunch_menu: '',
    dinner_available: true,
    dinner_menu: ''
  }
  const [weeklyMenuForm, setWeeklyMenuForm] = useState(emptyWeeklyMenu)

  const [menuForm, setMenuForm] = useState(emptyMenu)

  const emptyPlan = {
    name: '',
    description: '',
    duration_type: 'Monthly',
    price: '',
    breakfast_price: '0',
    lunch_price: '0',
    dinner_price: '0',
    includes_breakfast: true,
    includes_lunch: true,
    includes_dinner: true,
    is_active: true
  }

  const [planForm, setPlanForm] = useState(emptyPlan)

  const [profileForm, setProfileForm] = useState({
    business_name: '',
    phone: '',
    address: '',
    area: '',
    description: '',
    breakfast_cutoff_time: '07:00',
    lunch_cutoff_time: '10:00',
    dinner_cutoff_time: '16:00'
  })

  // Load dashboard data
  useEffect(() => {

    async function loadDashboard() {

      try {
        setLoading(true)
        setError('')

        const profileData = await apiRequest(
          '/provider/profile/',
          'GET',
          null,
          token
        )

        setProfile(profileData)

        setProfileForm({
          business_name: profileData.business_name || '',
          phone: profileData.phone || '',
          address: profileData.address || '',
          area: profileData.area || '',
          description: profileData.description || '',
          breakfast_cutoff_time: profileData.breakfast_cutoff_time?.slice(0, 5) || '07:00',
          lunch_cutoff_time: profileData.lunch_cutoff_time?.slice(0, 5) || '10:00',
          dinner_cutoff_time: profileData.dinner_cutoff_time?.slice(0, 5) || '16:00'
        })

        if (profileData.approval_status === 'Approved') {

          const mealData = await apiRequest(
            '/provider/meals/',
            'GET',
            null,
            token
          )

          const planData = await apiRequest(
            '/provider/meal-plans/',
            'GET',
            null,
            token
          )

          const dailyMenuData = await apiRequest(
            '/provider/daily-menus/',
            'GET',
            null,
            token
          )

          const weeklyMenuData = await apiRequest(
            '/provider/weekly-menus/',
            'GET',
            null,
            token
          )

          const holidayData = await apiRequest(
            '/provider/holidays/',
            'GET',
            null,
            token
          )

          const requestData = await apiRequest(
            '/provider/cancellation-requests/',
            'GET',
            null,
            token
          )

          const billData = await apiRequest(
            '/provider/bills/',
            'GET',
            null,
            token
          )

          setMeals(mealData)
          setPlans(planData)
          setDailyMenus(dailyMenuData)
          setWeeklyMenus(weeklyMenuData)
          setHolidays(holidayData)
          setRequests(requestData)
          setBills(billData)
        }

      } catch (err) {
        setError(err.message || 'Unable to load dashboard.')
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()

  }, [token])

  // Dashboard calculations
  const servedMeals = meals.filter(
    meal => meal.status === 'Served'
  ).length

  const scheduledMeals = meals.filter(
    meal => meal.status === 'Scheduled'
  ).length

  const pendingRequests = requests.filter(
    request => request.status === 'Pending'
  ).length

  const totalPending = bills.reduce(
    (total, bill) => total + Number(bill.remaining_amount),
    0
  )

  // Profile form changes
  function handleProfileChange(event) {
    const { name, value } = event.target

    setProfileForm({
      ...profileForm,
      [name]: value
    })
  }

  // Save business profile
  async function handleProfileSave(event) {
    event.preventDefault()

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      const updatedProfile = await apiRequest(
        '/provider/profile/',
        'PATCH',
        profileForm,
        token
      )

      setProfile(updatedProfile)
      setSuccess('Business profile updated successfully.')

    } catch (err) {
      setError(err.message || 'Unable to update profile.')
    } finally {
      setSaving(false)
    }
  }

  // Change section
  function changeSection(section) {
    setActiveSection(section)
    setError('')
    setSuccess('')
  }

  // Meal plan form changes
  function handlePlanChange(event) {
    const { name, value, type, checked } = event.target

    setPlanForm({
      ...planForm,
      [name]: type === 'checkbox' ? checked : value
    })
  }

  // Clear meal plan form
  function resetPlanForm() {
    setPlanForm(emptyPlan)
    setEditingPlanId(null)
  }

  // Load selected plan for editing
  function handleEditPlan(plan) {
    setPlanForm({
      name: plan.name || '',
      description: plan.description || '',
      duration_type: plan.duration_type || 'Monthly',
      price: plan.price ?? '',
      breakfast_price: plan.breakfast_price ?? '0',
      lunch_price: plan.lunch_price ?? '0',
      dinner_price: plan.dinner_price ?? '0',
      includes_breakfast: plan.includes_breakfast,
      includes_lunch: plan.includes_lunch,
      includes_dinner: plan.includes_dinner,
      is_active: plan.is_active
    })

    setEditingPlanId(plan.id)
    setError('')
    setSuccess('')
  }

  // Add or update meal plan
  async function handlePlanSave(event) {
    event.preventDefault()

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      const planData = {
        ...planForm,
        price: Number(planForm.price),
        breakfast_price: Number(planForm.breakfast_price),
        lunch_price: Number(planForm.lunch_price),
        dinner_price: Number(planForm.dinner_price)
      }

      if (editingPlanId) {

        await apiRequest(
          `/provider/meal-plans/${editingPlanId}/`,
          'PATCH',
          planData,
          token
        )

        setSuccess('Meal plan updated successfully.')

      } else {

        await apiRequest(
          '/provider/meal-plans/',
          'POST',
          planData,
          token
        )

        setSuccess('Meal plan added successfully.')
      }

      const updatedPlans = await apiRequest(
        '/provider/meal-plans/',
        'GET',
        null,
        token
      )

      setPlans(updatedPlans)
      resetPlanForm()

    } catch (err) {
      setError(err.message || 'Unable to save meal plan.')
    } finally {
      setSaving(false)
    }
  }

  // Activate or deactivate a plan
  async function handlePlanStatus(plan) {

    try {
      setError('')
      setSuccess('')

      await apiRequest(
        `/provider/meal-plans/${plan.id}/`,
        'PATCH',
        { is_active: !plan.is_active },
        token
      )

      const updatedPlans = await apiRequest(
        '/provider/meal-plans/',
        'GET',
        null,
        token
      )

      setPlans(updatedPlans)
      setSuccess('Meal plan status updated.')

    } catch (err) {
      setError(err.message || 'Unable to update plan status.')
    }
  }

  // Handle daily menu form changes
  function handleMenuChange(event) {
    const { name, value, type, checked } = event.target

    setMenuForm({
      ...menuForm,
      [name]: type === 'checkbox' ? checked : value
    })
  }

  // Clear daily menu form
  function resetMenuForm() {
    setMenuForm(emptyMenu)
    setEditingMenuId(null)
  }

  // Load menu for editing
  function handleEditMenu(menu) {
    setMenuForm({
      date: menu.date,
      breakfast_available: menu.breakfast_available,
      breakfast_menu: menu.breakfast_menu || '',
      lunch_available: menu.lunch_available,
      lunch_menu: menu.lunch_menu || '',
      dinner_available: menu.dinner_available,
      dinner_menu: menu.dinner_menu || ''
    })

    setEditingMenuId(menu.id)
    setError('')
    setSuccess('')
  }

  // Add or update daily menu
  async function handleMenuSave(event) {
    event.preventDefault()

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      if (editingMenuId) {

        await apiRequest(
          `/provider/daily-menus/${editingMenuId}/`,
          'PATCH',
          menuForm,
          token
        )

        setSuccess('Daily menu updated successfully.')

      } else {

        await apiRequest(
          '/provider/daily-menus/',
          'POST',
          menuForm,
          token
        )

        setSuccess('Daily menu added successfully.')
      }

      const updatedMenus = await apiRequest(
        '/provider/daily-menus/',
        'GET',
        null,
        token
      )

      setDailyMenus(updatedMenus)
      resetMenuForm()

    } catch (err) {
      setError(err.message || 'Unable to save daily menu.')
    } finally {
      setSaving(false)
    }
  }

  // Delete daily menu
  async function handleDeleteMenu(id) {

    const confirmed = window.confirm(
      'Are you sure you want to delete this daily menu?'
    )

    if (!confirmed) return

    try {
      setError('')
      setSuccess('')

      await apiRequest(
        `/provider/daily-menus/${id}/`,
        'DELETE',
        null,
        token
      )

      const updatedMenus = await apiRequest(
        '/provider/daily-menus/',
        'GET',
        null,
        token
      )

      setDailyMenus(updatedMenus)
      setSuccess('Daily menu deleted successfully.')

    } catch (err) {
      setError(err.message || 'Unable to delete daily menu.')
    }
  }

  // Handle weekly menu form changes
function handleWeeklyMenuChange(event) {
  const { name, value, type, checked } = event.target

  setWeeklyMenuForm({
    ...weeklyMenuForm,
    [name]: type === 'checkbox' ? checked : value
  })
}

// Reset weekly menu form
function resetWeeklyMenuForm() {
  setWeeklyMenuForm(emptyWeeklyMenu)
  setEditingWeeklyMenuId(null)
}

// Load weekly menu for editing
function handleEditWeeklyMenu(menu) {
  setWeeklyMenuForm({
    weekday: String(menu.weekday),
    breakfast_available: menu.breakfast_available,
    breakfast_menu: menu.breakfast_menu || '',
    lunch_available: menu.lunch_available,
    lunch_menu: menu.lunch_menu || '',
    dinner_available: menu.dinner_available,
    dinner_menu: menu.dinner_menu || ''
  })

  setEditingWeeklyMenuId(menu.id)
  setError('')
  setSuccess('')
}

// Add or update weekly menu
async function handleWeeklyMenuSave(event) {
  event.preventDefault()

  try {
    setSaving(true)
    setError('')
    setSuccess('')

    const menuData = {
      ...weeklyMenuForm,
      weekday: Number(weeklyMenuForm.weekday)
    }

    if (editingWeeklyMenuId) {

      await apiRequest(
        `/provider/weekly-menus/${editingWeeklyMenuId}/`,
        'PATCH',
        menuData,
        token
      )

      setSuccess('Weekly menu updated successfully.')

    } else {

      await apiRequest(
        '/provider/weekly-menus/',
        'POST',
        menuData,
        token
      )

      setSuccess('Weekly menu added successfully.')
    }

    const updatedMenus = await apiRequest(
      '/provider/weekly-menus/',
      'GET',
      null,
      token
    )

    setWeeklyMenus(updatedMenus)
    resetWeeklyMenuForm()

  } catch (err) {
    setError(err.message || 'Unable to save weekly menu.')
  } finally {
    setSaving(false)
  }
}

// Delete weekly menu
async function handleDeleteWeeklyMenu(id) {

  const confirmed = window.confirm(
    'Are you sure you want to delete this weekly menu?'
  )

  if (!confirmed) return

  try {
    setError('')
    setSuccess('')

    await apiRequest(
      `/provider/weekly-menus/${id}/`,
      'DELETE',
      null,
      token
    )

    const updatedMenus = await apiRequest(
      '/provider/weekly-menus/',
      'GET',
      null,
      token
    )

    setWeeklyMenus(updatedMenus)
    setSuccess('Weekly menu deleted successfully.')

  } catch (err) {
    setError(err.message || 'Unable to delete weekly menu.')
  }
}

  // Add a provider holiday
  async function handleAddHoliday(event) {
    event.preventDefault()

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      await apiRequest(
        '/provider/holidays/',
        'POST',
        { date: holidayDate },
        token
      )

      const updatedHolidays = await apiRequest(
        '/provider/holidays/',
        'GET',
        null,
        token
      )

      setHolidays(updatedHolidays)
      setHolidayDate('')
      setSuccess('Holiday added successfully.')

    } catch (err) {
      setError(err.message || 'Unable to add holiday.')
    } finally {
      setSaving(false)
    }
  }

  // Delete a provider holiday
  async function handleDeleteHoliday(id) {

    const confirmed = window.confirm(
      'Are you sure you want to delete this holiday?'
    )

    if (!confirmed) return

    try {
      setError('')
      setSuccess('')

      await apiRequest(
        `/provider/holidays/${id}/`,
        'DELETE',
        null,
        token
      )

      const updatedHolidays = await apiRequest(
        '/provider/holidays/',
        'GET',
        null,
        token
      )

      setHolidays(updatedHolidays)
      setSuccess('Holiday deleted successfully.')

    } catch (err) {
      setError(err.message || 'Unable to delete holiday.')
    }
  }

  async function refreshProviderData() {
    const updatedMeals = await apiRequest('/provider/meals/', 'GET', null, token)
    const updatedRequests = await apiRequest('/provider/cancellation-requests/', 'GET', null, token)
    const updatedBills = await apiRequest('/provider/bills/', 'GET', null, token)

    setMeals(updatedMeals)
    setRequests(updatedRequests)
    setBills(updatedBills)
  }

  async function handleMarkServed(mealId) {
    try {
      setError('')
      setSuccess('')

      await apiRequest(
        `/provider/meals/${mealId}/served/`,
        'POST',
        null,
        token
      )

      await refreshProviderData()
      setSuccess('Meal marked as served successfully.')
    } catch (err) {
      setError(err.message || 'Unable to mark meal as served.')
    }
  }

  async function handleReviewRequest(request, decision) {
    let response = ''

    if (decision === 'Rejected') {
      response = window.prompt('Enter the reason for rejection:')

      if (!response || !response.trim()) return
    }

    try {
      setError('')
      setSuccess('')

      await apiRequest(
        `/provider/cancellation-requests/${request.id}/review/`,
        'PATCH',
        {
          status: decision,
          provider_response: response
        },
        token
      )

      await refreshProviderData()
      setSuccess(`Cancellation request ${decision.toLowerCase()}.`)
    } catch (err) {
      setError(err.message || 'Unable to review cancellation request.')
    }
  }

  async function handleGenerateBills() {
    const today = new Date()
    const previousMonth = today.getMonth() === 0 ? 12 : today.getMonth()
    const previousYear = today.getMonth() === 0
      ? today.getFullYear() - 1
      : today.getFullYear()

    const month = window.prompt(
      'Enter billing month (1-12):',
      String(previousMonth)
    )

    if (month === null) return

    const year = window.prompt(
      'Enter billing year:',
      String(previousYear)
    )

    if (year === null) return

    try {
      setError('')
      setSuccess('')

      await apiRequest(
        '/provider/bills/generate/',
        'POST',
        {
          month: Number(month),
          year: Number(year)
        },
        token
      )

      await refreshProviderData()
      setSuccess('Monthly bills generated successfully.')
    } catch (err) {
      setError(err.message || 'Unable to generate bills.')
    }
  }

  async function handleRecordPayment(bill) {
    const amount = window.prompt(
      `Enter payment amount. Remaining amount: ₹${bill.remaining_amount}`
    )

    if (amount === null || !amount.trim()) return

    const paymentMethod = window.prompt(
      'Enter payment method: Cash or UPI',
      'Cash'
    )

    if (!paymentMethod) return

    const method = paymentMethod.trim()

    if (method !== 'Cash' && method !== 'UPI') {
      setError('Payment method must be Cash or UPI.')
      return
    }

    let reference = ''

    if (method === 'UPI') {
      reference = window.prompt('Enter UPI transaction reference:')

      if (!reference || !reference.trim()) return
    }

    try {
      setError('')
      setSuccess('')

      await apiRequest(
        `/provider/bills/${bill.id}/payments/`,
        'POST',
        {
          amount: Number(amount),
          payment_method: method,
          transaction_reference: reference
        },
        token
      )

      await refreshProviderData()
      setSuccess('Payment recorded successfully.')
    } catch (err) {
      setError(err.message || 'Unable to record payment.')
    }
  }

  if (loading) {
    return (
      <div className="provider-loading">
        Loading dashboard...
      </div>
    )
  }

  return (
    <div className="provider-dashboard">

      {/* Sidebar */}
      <aside className="provider-sidebar">

        <Logo />

        <h3>Provider Panel</h3>

        <nav>

          {[
            'Dashboard',
            'Business Profile',
            'Meal Plans',
            'Daily Menus',
            'Weekly Menus',
            'Holidays',
            'Student Meals',
            'Cancellation Requests',
            'Billing & Payments'
          ].map(section => (
            <button
              key={section}
              className={activeSection === section ? 'active' : ''}
              onClick={() => changeSection(section)}
            >
              {section}
            </button>
          ))}

        </nav>

        <div className="provider-sidebar-bottom">
          <LogoutButton />
        </div>

      </aside>

      {/* Main content */}
      <main className="provider-main">

        <header className="provider-header">
          <div>
            <h1>{activeSection}</h1>
            <p>Manage your tiffin service in one place.</p>
          </div>

          <NotificationBell />
        </header>

        {error && (
          <p className="provider-error">{error}</p>
        )}

        {success && (
          <p className="provider-success">{success}</p>
        )}

        {profile && (
          <section className="provider-welcome">
            <div>
              <h2>Welcome, {profile.business_name}</h2>
              <p>{profile.area}</p>
            </div>

            <span className={`provider-status ${profile.approval_status.toLowerCase()}`}>
              {profile.approval_status}
            </span>
          </section>
        )}

        {profile?.approval_status === 'Pending' && (
          <section className="provider-notice">
            <h3>Application Under Review</h3>
            <p>
              Your account is waiting for admin approval.
              Management features will be available after approval.
            </p>
          </section>
        )}

        {profile?.approval_status === 'Rejected' && (
          <section className="provider-notice">
            <h3>Application Rejected</h3>
            <p>
              {profile.rejection_reason || 'Please contact the administrator.'}
            </p>
          </section>
        )}

        {/* Dashboard */}
        {activeSection === 'Dashboard' && profile?.approval_status === 'Approved' && (
          <>

            <section className="provider-stats">

              <div className="provider-stat-card">
                <h3>{plans.length}</h3>
                <p>Meal Plans</p>
              </div>

              <div className="provider-stat-card">
                <h3>{meals.length}</h3>
                <p>Total Meal Records</p>
              </div>

              <div className="provider-stat-card">
                <h3>{scheduledMeals}</h3>
                <p>Scheduled Meals</p>
              </div>

              <div className="provider-stat-card">
                <h3>{servedMeals}</h3>
                <p>Meals Served</p>
              </div>

              <div className="provider-stat-card">
                <h3>{pendingRequests}</h3>
                <p>Pending Requests</p>
              </div>

              <div className="provider-stat-card">
                <h3>₹{totalPending.toFixed(2)}</h3>
                <p>Pending Payments</p>
              </div>

            </section>

            <section className="provider-dashboard-info">
              <h2>Business Information</h2>
              <p><strong>Business:</strong> {profile.business_name}</p>
              <p><strong>Email:</strong> {profile.email}</p>
              <p><strong>Phone:</strong> {profile.phone}</p>
              <p><strong>Address:</strong> {profile.address}</p>
              <p><strong>Area:</strong> {profile.area}</p>
            </section>

            <section className="provider-dashboard-info">
              <h2>Quick Overview</h2>
              <p>
                You currently have {plans.length} meal plans,
                {pendingRequests} pending cancellation requests
                and {bills.length} generated bills.
              </p>
            </section>

          </>
        )}

        {/* Business Profile */}
        {activeSection === 'Business Profile' && profile && (
          <section className="provider-profile-section">

            <h2>Business Profile</h2>
            <p>View and update your tiffin service information.</p>

            <form onSubmit={handleProfileSave}>

              <div className="provider-form-group">
                <label>Business Name</label>
                <input
                  name="business_name"
                  value={profileForm.business_name}
                  onChange={handleProfileChange}
                  required
                />
              </div>

              <div className="provider-form-group">
                <label>Phone Number</label>
                <input
                  name="phone"
                  value={profileForm.phone}
                  onChange={handleProfileChange}
                  required
                />
              </div>

              <div className="provider-form-group">
                <label>Business Address</label>
                <textarea
                  name="address"
                  value={profileForm.address}
                  onChange={handleProfileChange}
                  required
                />
              </div>

              <div className="provider-form-group">
                <label>Area</label>
                <input
                  name="area"
                  value={profileForm.area}
                  onChange={handleProfileChange}
                  required
                />
              </div>

              <div className="provider-form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={profileForm.description}
                  onChange={handleProfileChange}
                />
              </div>

              <div className="provider-form-group">
                <label>Breakfast Skip Cutoff Time</label>
                <input
                  type="time"
                  name="breakfast_cutoff_time"
                  value={profileForm.breakfast_cutoff_time}
                  onChange={handleProfileChange}
                  required
                />
                <small>
                  Students must skip breakfast before this time on the previous day.
                </small>
              </div>

              <div className="provider-form-group">
                <label>Lunch Skip Cutoff Time</label>
                <input
                  type="time"
                  name="lunch_cutoff_time"
                  value={profileForm.lunch_cutoff_time}
                  onChange={handleProfileChange}
                  required
                />
                <small>
                  Students must skip lunch before this time on the previous day.
                </small>
              </div>

              <div className="provider-form-group">
                <label>Dinner Skip Cutoff Time</label>
                <input
                  type="time"
                  name="dinner_cutoff_time"
                  value={profileForm.dinner_cutoff_time}
                  onChange={handleProfileChange}
                  required
                />
                <small>
                  Students must skip dinner before this time on the previous day.
                </small>
              </div>

              <button
                type="submit"
                className="provider-save-button"
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>

            </form>

          </section>
        )}

        {/* Meal Plans */}
        {activeSection === 'Meal Plans' && profile?.approval_status === 'Approved' && (
          <section className="provider-profile-section">

            <h2>
              {editingPlanId ? 'Edit Meal Plan' : 'Add New Meal Plan'}
            </h2>

            <form onSubmit={handlePlanSave}>

              <div className="provider-form-group">
                <label>Plan Name</label>
                <input
                  name="name"
                  value={planForm.name}
                  onChange={handlePlanChange}
                  required
                />
              </div>

              <div className="provider-form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={planForm.description}
                  onChange={handlePlanChange}
                />
              </div>

              <div className="provider-form-group">
                <label>Duration</label>
                <select
                  name="duration_type"
                  value={planForm.duration_type}
                  onChange={handlePlanChange}
                >
                  <option value="Daily">Daily</option>
                  <option value="Weekly">Weekly</option>
                  <option value="Monthly">Monthly</option>
                </select>
              </div>

              <div className="provider-form-group">
                <label>Overall Plan Price (₹)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  name="price"
                  value={planForm.price}
                  onChange={handlePlanChange}
                  required
                />
              </div>

              <h3>Included Meals and Prices</h3>

              <div className="provider-meal-option">
                <label>
                  <input
                    type="checkbox"
                    name="includes_breakfast"
                    checked={planForm.includes_breakfast}
                    onChange={handlePlanChange}
                  />
                  Breakfast
                </label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  name="breakfast_price"
                  value={planForm.breakfast_price}
                  onChange={handlePlanChange}
                  placeholder="Breakfast price"
                />
              </div>

              <div className="provider-meal-option">
                <label>
                  <input
                    type="checkbox"
                    name="includes_lunch"
                    checked={planForm.includes_lunch}
                    onChange={handlePlanChange}
                  />
                  Lunch
                </label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  name="lunch_price"
                  value={planForm.lunch_price}
                  onChange={handlePlanChange}
                  placeholder="Lunch price"
                />
              </div>

              <div className="provider-meal-option">
                <label>
                  <input
                    type="checkbox"
                    name="includes_dinner"
                    checked={planForm.includes_dinner}
                    onChange={handlePlanChange}
                  />
                  Dinner
                </label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  name="dinner_price"
                  value={planForm.dinner_price}
                  onChange={handlePlanChange}
                  placeholder="Dinner price"
                />
              </div>

              <div className="provider-form-group">
                <label>
                  <input
                    type="checkbox"
                    name="is_active"
                    checked={planForm.is_active}
                    onChange={handlePlanChange}
                  />
                  {' '}Plan is active
                </label>
              </div>

              <button
                type="submit"
                className="provider-save-button"
                disabled={saving}
              >
                {saving ? 'Saving...' : editingPlanId ? 'Update Plan' : 'Add Plan'}
              </button>

              {editingPlanId && (
                <button
                  type="button"
                  className="provider-cancel-button"
                  onClick={resetPlanForm}
                >
                  Cancel Editing
                </button>
              )}

            </form>

            <hr />

            <h2>Existing Meal Plans</h2>

            {plans.length === 0 ? (
              <p>No meal plans added yet.</p>
            ) : (

              plans.map(plan => (
                <div className="provider-plan-card" key={plan.id}>

                  <div>
                    <h3>{plan.name}</h3>
                    <p>{plan.description}</p>
                    <p><strong>Duration:</strong> {plan.duration_type}</p>
                    <p><strong>Overall Price:</strong> ₹{plan.price}</p>

                    <p>
                      <strong>Meals:</strong>{' '}
                      {[
                        plan.includes_breakfast && 'Breakfast',
                        plan.includes_lunch && 'Lunch',
                        plan.includes_dinner && 'Dinner'
                      ].filter(Boolean).join(', ')}
                    </p>

                    <p>
                      <strong>Status:</strong>{' '}
                      {plan.is_active ? 'Active' : 'Inactive'}
                    </p>
                  </div>

                  <div className="provider-plan-actions">

                    <button
                      type="button"
                      onClick={() => handleEditPlan(plan)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handlePlanStatus(plan)}
                    >
                      {plan.is_active ? 'Deactivate' : 'Activate'}
                    </button>

                  </div>

                </div>
              ))

            )}

          </section>
        )}

        {/* Daily Menus */}
        {activeSection === 'Daily Menus' && profile?.approval_status === 'Approved' && (
          <section className="provider-profile-section">

            <h2>
              {editingMenuId ? 'Edit Daily Menu' : 'Add Daily Menu'}
            </h2>

            <form onSubmit={handleMenuSave}>

              <div className="provider-form-group">
                <label>Select Date</label>
                <input
                  type="date"
                  name="date"
                  value={menuForm.date}
                  onChange={handleMenuChange}
                  min={new Date().toLocaleDateString('en-CA')}
                  required
                />
              </div>

              <h3>Breakfast</h3>

              <div className="provider-meal-option">
                <label>
                  <input
                    type="checkbox"
                    name="breakfast_available"
                    checked={menuForm.breakfast_available}
                    onChange={handleMenuChange}
                  />
                  Breakfast Available
                </label>
              </div>

              <div className="provider-form-group">
                <label>Breakfast Menu</label>
                <textarea
                  name="breakfast_menu"
                  value={menuForm.breakfast_menu}
                  onChange={handleMenuChange}
                  placeholder="Example: Poha, tea"
                  disabled={!menuForm.breakfast_available}
                />
              </div>

              <h3>Lunch</h3>

              <div className="provider-meal-option">
                <label>
                  <input
                    type="checkbox"
                    name="lunch_available"
                    checked={menuForm.lunch_available}
                    onChange={handleMenuChange}
                  />
                  Lunch Available
                </label>
              </div>

              <div className="provider-form-group">
                <label>Lunch Menu</label>
                <textarea
                  name="lunch_menu"
                  value={menuForm.lunch_menu}
                  onChange={handleMenuChange}
                  placeholder="Example: Chapati, rice, dal"
                  disabled={!menuForm.lunch_available}
                />
              </div>

              <h3>Dinner</h3>

              <div className="provider-meal-option">
                <label>
                  <input
                    type="checkbox"
                    name="dinner_available"
                    checked={menuForm.dinner_available}
                    onChange={handleMenuChange}
                  />
                  Dinner Available
                </label>
              </div>

              <div className="provider-form-group">
                <label>Dinner Menu</label>
                <textarea
                  name="dinner_menu"
                  value={menuForm.dinner_menu}
                  onChange={handleMenuChange}
                  placeholder="Example: Roti, vegetable, dal"
                  disabled={!menuForm.dinner_available}
                />
              </div>

              <button
                type="submit"
                className="provider-save-button"
                disabled={saving}
              >
                {saving ? 'Saving...' : editingMenuId ? 'Update Menu' : 'Add Menu'}
              </button>

              {editingMenuId && (
                <button
                  type="button"
                  className="provider-cancel-button"
                  onClick={resetMenuForm}
                >
                  Cancel Editing
                </button>
              )}

            </form>

            <hr />

            <h2>Existing Daily Menus</h2>

            {dailyMenus.length === 0 ? (
              <p>No daily menus added yet.</p>
            ) : (

              dailyMenus.map(menu => (
                <div className="provider-plan-card" key={menu.id}>

                  <h3>{menu.date}</h3>

                  <p>
                    <strong>Breakfast:</strong>{' '}
                    {menu.breakfast_available
                      ? menu.breakfast_menu
                      : 'Not Available'}
                  </p>

                  <p>
                    <strong>Lunch:</strong>{' '}
                    {menu.lunch_available
                      ? menu.lunch_menu
                      : 'Not Available'}
                  </p>

                  <p>
                    <strong>Dinner:</strong>{' '}
                    {menu.dinner_available
                      ? menu.dinner_menu
                      : 'Not Available'}
                  </p>

                  <div className="provider-plan-actions">

                    <button
                      type="button"
                      onClick={() => handleEditMenu(menu)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteMenu(menu.id)}
                    >
                      Delete
                    </button>

                  </div>

                </div>
              ))

            )}

          </section>
        )}


{/* Weekly Menus */}
{activeSection === 'Weekly Menus' && profile?.approval_status === 'Approved' && (
  <section className="provider-profile-section">

    <h2>
      {editingWeeklyMenuId ? 'Edit Weekly Menu' : 'Add Weekly Menu'}
    </h2>

    <p>
      Set a repeating menu for each weekday.
      Students will see this menu for matching dates unless a daily menu overrides it.
    </p>

    <form onSubmit={handleWeeklyMenuSave}>

      <div className="provider-form-group">
        <label>Select Weekday</label>

        <select
          name="weekday"
          value={weeklyMenuForm.weekday}
          onChange={handleWeeklyMenuChange}
          disabled={!!editingWeeklyMenuId}
        >
          <option value="0">Monday</option>
          <option value="1">Tuesday</option>
          <option value="2">Wednesday</option>
          <option value="3">Thursday</option>
          <option value="4">Friday</option>
          <option value="5">Saturday</option>
          <option value="6">Sunday</option>
        </select>
      </div>

      <h3>Breakfast</h3>

      <div className="provider-meal-option">
        <label>
          <input
            type="checkbox"
            name="breakfast_available"
            checked={weeklyMenuForm.breakfast_available}
            onChange={handleWeeklyMenuChange}
          />
          Breakfast Available
        </label>
      </div>

      <div className="provider-form-group">
        <label>Breakfast Menu</label>
        <textarea
          name="breakfast_menu"
          value={weeklyMenuForm.breakfast_menu}
          onChange={handleWeeklyMenuChange}
          placeholder="Example: Poha, tea"
          disabled={!weeklyMenuForm.breakfast_available}
        />
      </div>

      <h3>Lunch</h3>

      <div className="provider-meal-option">
        <label>
          <input
            type="checkbox"
            name="lunch_available"
            checked={weeklyMenuForm.lunch_available}
            onChange={handleWeeklyMenuChange}
          />
          Lunch Available
        </label>
      </div>

      <div className="provider-form-group">
        <label>Lunch Menu</label>
        <textarea
          name="lunch_menu"
          value={weeklyMenuForm.lunch_menu}
          onChange={handleWeeklyMenuChange}
          placeholder="Example: Chapati, rice, dal"
          disabled={!weeklyMenuForm.lunch_available}
        />
      </div>

      <h3>Dinner</h3>

      <div className="provider-meal-option">
        <label>
          <input
            type="checkbox"
            name="dinner_available"
            checked={weeklyMenuForm.dinner_available}
            onChange={handleWeeklyMenuChange}
          />
          Dinner Available
        </label>
      </div>

      <div className="provider-form-group">
        <label>Dinner Menu</label>
        <textarea
          name="dinner_menu"
          value={weeklyMenuForm.dinner_menu}
          onChange={handleWeeklyMenuChange}
          placeholder="Example: Roti, vegetable, dal"
          disabled={!weeklyMenuForm.dinner_available}
        />
      </div>

      <button
        type="submit"
        className="provider-save-button"
        disabled={saving}
      >
        {saving
          ? 'Saving...'
          : editingWeeklyMenuId
            ? 'Update Weekly Menu'
            : 'Add Weekly Menu'}
      </button>

      {editingWeeklyMenuId && (
        <button
          type="button"
          className="provider-cancel-button"
          onClick={resetWeeklyMenuForm}
        >
          Cancel Editing
        </button>
      )}

    </form>

    <hr />

    <h2>Existing Weekly Menus</h2>

    {weeklyMenus.length === 0 ? (
      <p>No weekly menus added yet.</p>
    ) : (
      weeklyMenus.map(menu => (
        <div className="provider-plan-card" key={menu.id}>

          <h3>
            {[
              'Monday',
              'Tuesday',
              'Wednesday',
              'Thursday',
              'Friday',
              'Saturday',
              'Sunday'
            ][menu.weekday]}
          </h3>

          <p>
            <strong>Breakfast:</strong>{' '}
            {menu.breakfast_available
              ? menu.breakfast_menu
              : 'Not Available'}
          </p>

          <p>
            <strong>Lunch:</strong>{' '}
            {menu.lunch_available
              ? menu.lunch_menu
              : 'Not Available'}
          </p>

          <p>
            <strong>Dinner:</strong>{' '}
            {menu.dinner_available
              ? menu.dinner_menu
              : 'Not Available'}
          </p>

          <div className="provider-plan-actions">

            <button
              type="button"
              onClick={() => handleEditWeeklyMenu(menu)}
            >
              Edit
            </button>

            <button
              type="button"
              onClick={() => handleDeleteWeeklyMenu(menu.id)}
            >
              Delete
            </button>

          </div>

        </div>
      ))
    )}

  </section>
)}


        {activeSection === 'Student Meals' && profile?.approval_status === 'Approved' && (
          <section className="provider-section">
            <h2>Student Meals</h2>
            <p>View student meals and update their serving status.</p>

            {meals.length === 0 ? (
              <p>No student meals found.</p>
            ) : (
              <div className="provider-list">
                {meals.map(meal => (
                  <div className="provider-card" key={meal.id}>
                    <h3>{meal.student_name || meal.student_email}</h3>

                    <p>Email: {meal.student_email}</p>
                    <p>Meal Plan: {meal.plan_name}</p>
                    <p>Date: {meal.date}</p>
                    <p>Meal Type: {meal.meal_type}</p>
                    <p>Price: ₹{meal.price}</p>
                    <p>Status: <strong>{meal.status}</strong></p>

                    {meal.status === 'Scheduled' &&
                      meal.date === `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(new Date().getDate()).padStart(2, '0')}` && (
                        <button
                          type="button"
                          onClick={() => handleMarkServed(meal.id)}
                        >
                          Mark as Served
                        </button>
                      )}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {activeSection === 'Cancellation Requests' && profile?.approval_status === 'Approved' && (
          <section className="provider-section">
            <h2>Cancellation Requests</h2>
            <p>Review students' emergency cancellation requests.</p>

            {requests.length === 0 ? (
              <p>No pending cancellation requests.</p>
            ) : (
              <div className="provider-list">
                {requests.map(request => (
                  <div className="provider-card" key={request.id}>
                    <h3>{request.student_email}</h3>

                    <p>Date: {request.date}</p>
                    <p>Meal Type: {request.meal_type}</p>
                    <p>Request Type: {request.request_type}</p>
                    <p>Reason: {request.reason}</p>
                    <p>Status: <strong>{request.status}</strong></p>

                    {request.status === 'Pending' && (
                      <div>
                        <button
                          type="button"
                          onClick={() => handleReviewRequest(request, 'Approved')}
                        >
                          Approve
                        </button>

                        <button
                          type="button"
                          onClick={() => handleReviewRequest(request, 'Rejected')}
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {activeSection === 'Billing & Payments' && profile?.approval_status === 'Approved' && (
          <section className="provider-section">
            <h2>Billing & Payments</h2>
            <p>Generate monthly bills and record student payments.</p>

            <button
              type="button"
              onClick={handleGenerateBills}
            >
              Generate Monthly Bills
            </button>

            {bills.length === 0 ? (
              <p>No bills generated yet.</p>
            ) : (
              <div className="provider-list">
                {bills.map(bill => (
                  <div className="provider-card" key={bill.id}>
                    <h3>{bill.student_email}</h3>

                    <p>
                      Billing Period: {bill.billing_period_start} to {bill.billing_period_end}
                    </p>

                    <p>Total Amount: ₹{bill.total_amount}</p>
                    <p>Amount Paid: ₹{bill.amount_paid}</p>
                    <p>Remaining Amount: ₹{bill.remaining_amount}</p>
                    <p>Payment Status: <strong>{bill.payment_status}</strong></p>

                    {Number(bill.remaining_amount) > 0 && (
                      <button
                        type="button"
                        onClick={() => handleRecordPayment(bill)}
                      >
                        Record Payment
                      </button>
                    )}

                    {bill.payments && bill.payments.length > 0 && (
                      <div>
                        <h4>Payment History</h4>

                        {bill.payments.map(payment => (
                          <p key={payment.id}>
                            ₹{payment.amount} - {payment.payment_method}
                            {payment.transaction_reference
                              ? ` (${payment.transaction_reference})`
                              : ''}
                            {' - '}
                            {payment.payment_date}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Holidays */}
        {activeSection === 'Holidays' && profile?.approval_status === 'Approved' && (
          <section className="provider-profile-section">

            <h2>Manage Holidays</h2>

            <p>
              Add dates when your tiffin service will remain closed.
              Meals will not be scheduled for these dates.
            </p>

            <form onSubmit={handleAddHoliday}>

              <div className="provider-form-group">
                <label>Select Holiday Date</label>

                <input
                  type="date"
                  value={holidayDate}
                  onChange={(event) => setHolidayDate(event.target.value)}
                  min={new Date().toLocaleDateString('en-CA')}
                  required
                />
              </div>

              <button
                type="submit"
                className="provider-save-button"
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Add Holiday'}
              </button>

            </form>

            <hr />

            <h2>Existing Holidays</h2>

            {holidays.length === 0 ? (
              <p>No holidays added yet.</p>
            ) : (

              holidays.map(holiday => (
                <div className="provider-plan-card" key={holiday.id}>

                  <h3>{holiday.date}</h3>

                  <p>Service closed for this date.</p>

                  <div className="provider-plan-actions">
                    <button
                      type="button"
                      onClick={() => handleDeleteHoliday(holiday.id)}
                    >
                      Delete
                    </button>
                  </div>

                </div>
              ))

            )}

          </section>
        )}

      </main>
    </div>
  )
}

export default ProviderDashboard
