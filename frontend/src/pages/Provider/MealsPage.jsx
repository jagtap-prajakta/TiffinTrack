import { useEffect, useState } from 'react'
import api from '../../services/api'
import AsyncState from '../../components/AsyncState'
import { getErrorMessage } from '../../utils/errors'

import { getLocalDate } from '../../utils/date'

export default function MealsPage() {
  const [menus, setMenus] = useState([])
  const [plans, setPlans] = useState([])
  const [holidays, setHolidays] = useState([])
  const [profile, setProfile] = useState(null)
  const [menuForm, setMenuForm] = useState(() => ({ date: getLocalDate(), meal_type: 'Lunch', description: '', notes: '' }))
  const [planForm, setPlanForm] = useState({ name: '', description: '', meal_type: 'Lunch', price_per_meal: '', duration: 'Monthly', is_available: true })
  const [holidayForm, setHolidayForm] = useState(() => ({ date: getLocalDate(), reason: '' }))
  const [editingMenu, setEditingMenu] = useState(null)
  const [editingPlan, setEditingPlan] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  function loadKitchen() {
    Promise.all([
      api.get('/menus/'),
      api.get('/plans/'),
      api.get('/provider/holidays/'),
      api.get('/provider/profile/'),
    ]).then(([menuResponse, planResponse, holidayResponse, profileResponse]) => {
      setMenus(menuResponse.data)
      setPlans(planResponse.data)
      setHolidays(holidayResponse.data)
      setProfile(profileResponse.data)
    }).catch(requestError => setError(getErrorMessage(requestError, 'Could not load kitchen data.')))
      .finally(() => setLoading(false))
  }

  useEffect(loadKitchen, [])

  function updateForm(setForm, name, value) {
    setForm(previous => ({ ...previous, [name]: value }))
  }

  async function saveRequest(request, successMessage) {
    setSaving(true)
    setError('')
    setMessage('')
    try {
      await request()
      setMessage(successMessage)
      loadKitchen()
      return true
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Could not save your changes.'))
      return false
    } finally {
      setSaving(false)
    }
  }

  async function saveMenu(event) {
    event.preventDefault()
    const request = () => editingMenu
      ? api.patch(`/menus/${editingMenu}/`, menuForm)
      : api.post('/menus/', menuForm)
    const saved = await saveRequest(request, editingMenu ? 'Menu updated.' : 'Menu published.')
    if (!saved) return
    setEditingMenu(null)
    setMenuForm({ date: getLocalDate(), meal_type: 'Lunch', description: '', notes: '' })
  }

  async function savePlan(event) {
    event.preventDefault()
    const request = () => editingPlan
      ? api.patch(`/plans/${editingPlan}/`, planForm)
      : api.post('/plans/', planForm)
    const saved = await saveRequest(request, editingPlan ? 'Meal plan updated.' : 'Meal plan created.')
    if (!saved) return
    setEditingPlan(null)
    setPlanForm({ name: '', description: '', meal_type: 'Lunch', price_per_meal: '', duration: 'Monthly', is_available: true })
  }

  async function saveHoliday(event) {
    event.preventDefault()
    const saved = await saveRequest(() => api.post('/provider/holidays/', holidayForm), 'Provider holiday added.')
    if (!saved) return
    setHolidayForm({ date: getLocalDate(), reason: '' })
  }

  function startEditingMenu(menu) {
    setEditingMenu(menu.id)
    setMenuForm({ date: menu.date, meal_type: menu.meal_type, description: menu.description, notes: menu.notes || '' })
  }

  function removeRecord(path, successMessage) {
    saveRequest(() => api.delete(path), successMessage)
  }

  function updateProfile(event) {
    event.preventDefault()
    saveRequest(() => api.patch('/provider/profile/', profile), 'Kitchen profile updated.')
  }

  return (
    <div className="content">
      <div className="page-heading"><h1>Meal management</h1><p>Publish menus, manage your plans, and set kitchen holidays.</p></div>
      {message && <p className="success-message">{message}</p>}
      <AsyncState loading={loading} error={error}>
        <>
          <section className="panel">
            <h3>Kitchen profile</h3>
            {profile && <form onSubmit={updateProfile}><div className="form-grid">
              <label>Kitchen name<input value={profile.kitchen_name} onChange={event => updateForm(setProfile, 'kitchen_name', event.target.value)} required /></label>
              <label>City<input value={profile.city} onChange={event => updateForm(setProfile, 'city', event.target.value)} /></label>
              <label>Phone<input value={profile.phone} inputMode="numeric" maxLength={10} onChange={event => updateForm(setProfile, 'phone', event.target.value)} /></label>
              <label>Skip cutoff<input type="time" value={profile.cutoff_time} onChange={event => updateForm(setProfile, 'cutoff_time', event.target.value)} required /></label>
              <label>Address<input value={profile.address} onChange={event => updateForm(setProfile, 'address', event.target.value)} /></label>
            </div><button className="btn" type="submit" disabled={saving}>Save profile</button></form>}
          </section>
          <section className="panel upcoming">
            <h3>{editingMenu ? 'Edit published menu' : 'Publish a menu'}</h3>
            <form onSubmit={saveMenu}><div className="form-grid">
              <label>Service date<input type="date" value={menuForm.date} onChange={event => updateForm(setMenuForm, 'date', event.target.value)} required /></label>
              <label>Meal<select value={menuForm.meal_type} onChange={event => updateForm(setMenuForm, 'meal_type', event.target.value)}><option>Breakfast</option><option>Lunch</option><option>Dinner</option></select></label>
              <label>Menu description<input value={menuForm.description} onChange={event => updateForm(setMenuForm, 'description', event.target.value)} required /></label>
              <label>Notes<input value={menuForm.notes} onChange={event => updateForm(setMenuForm, 'notes', event.target.value)} /></label>
            </div><button className="btn" type="submit" disabled={saving}>{saving ? 'Saving...' : editingMenu ? 'Save menu' : 'Publish menu'}</button>
            {editingMenu && <button className="secondary-btn" type="button" onClick={() => { setEditingMenu(null); setMenuForm({ date: getLocalDate(), meal_type: 'Lunch', description: '', notes: '' }) }}>Cancel edit</button>}</form>
            <h3>Published menus</h3>            {menus.length ? <table><thead><tr><th>DATE</th><th>MEAL</th><th>MENU</th><th>COMPLETED</th><th>ACTIONS</th></tr></thead><tbody>
              {menus.map(menu => <tr key={menu.id}><td>{menu.date}</td><td>{menu.meal_type}</td><td>{menu.description}</td><td>{menu.is_completed ? 'Yes' : 'No'}</td><td><button className="outline-btn" onClick={() => saveRequest(() => api.patch(`/menus/${menu.id}/`, { is_completed: !menu.is_completed }), menu.is_completed ? 'Menu marked incomplete.' : 'Menu marked completed.')}>{menu.is_completed ? 'Undo' : 'Mark completed'}</button><button className="outline-btn" onClick={() => startEditingMenu(menu)}>Edit</button><button className="outline-btn" onClick={() => removeRecord(`/menus/${menu.id}/`, 'Menu removed.')}>Delete</button></td></tr>)}
            </tbody></table> : <p>No menus published yet.</p>}
          </section>
          <section className="panel upcoming">
            <h3>{editingPlan ? 'Edit meal plan' : 'Create a meal plan'}</h3>
            <form onSubmit={savePlan}><div className="form-grid">
              <label>Plan name<input value={planForm.name} onChange={event => updateForm(setPlanForm, 'name', event.target.value)} required /></label>
              <label>Meal type<select value={planForm.meal_type} onChange={event => updateForm(setPlanForm, 'meal_type', event.target.value)}><option>Breakfast</option><option>Lunch</option><option>Dinner</option><option>Full Day</option></select></label>
              <label>Price per meal<input type="number" min="0.01" step="0.01" value={planForm.price_per_meal} onChange={event => updateForm(setPlanForm, 'price_per_meal', event.target.value)} required /></label>
              <label>Billing duration<select value={planForm.duration} onChange={event => updateForm(setPlanForm, 'duration', event.target.value)}><option>Daily</option><option>Weekly</option><option>Monthly</option></select></label>
              <label>Description<input value={planForm.description} onChange={event => updateForm(setPlanForm, 'description', event.target.value)} /></label>
            </div><button className="btn" type="submit" disabled={saving}>{saving ? 'Saving...' : editingPlan ? 'Save plan' : 'Create plan'}</button>
              {editingPlan && <button className="secondary-btn" type="button" onClick={() => { setEditingPlan(null); setPlanForm({ name: '', description: '', meal_type: 'Lunch', price_per_meal: '', duration: 'Monthly', is_available: true }) }}>Cancel edit</button>}
            </form>
            {plans.length ? <table><thead><tr><th>PLAN</th><th>MEAL TYPE</th><th>PRICE</th><th>AVAILABLE</th><th>ACTION</th></tr></thead><tbody>
              {plans.map(plan => <tr key={plan.id}><td>{plan.name}</td><td>{plan.meal_type}</td><td>₹{plan.price_per_meal}</td><td>{plan.is_available ? 'Yes' : 'No'}</td><td><button className="outline-btn" onClick={() => { setEditingPlan(plan.id); setPlanForm({ name: plan.name, description: plan.description, meal_type: plan.meal_type, price_per_meal: plan.price_per_meal, duration: plan.duration, is_available: plan.is_available }) }}>Edit</button><button className="outline-btn" onClick={() => saveRequest(() => api.patch(`/plans/${plan.id}/`, { is_available: !plan.is_available }), plan.is_available ? 'Plan made unavailable.' : 'Plan made available.')}>{plan.is_available ? 'Disable' : 'Enable'}</button><button className="outline-btn" onClick={() => removeRecord(`/plans/${plan.id}/`, 'Plan removed.')}>Delete</button></td></tr>)}
            </tbody></table> : <p>No meal plans created yet.</p>}
          </section>
          <section className="panel upcoming"><h3>Provider holidays</h3>
            <form onSubmit={saveHoliday}><div className="form-grid">
              <label>Date<input type="date" value={holidayForm.date} onChange={event => updateForm(setHolidayForm, 'date', event.target.value)} required /></label>
              <label>Reason<input value={holidayForm.reason} maxLength={200} onChange={event => updateForm(setHolidayForm, 'reason', event.target.value)} /></label>
            </div><button className="btn" type="submit" disabled={saving}>{saving ? 'Saving...' : 'Add holiday'}</button></form>
            {holidays.length ? <table><thead><tr><th>DATE</th><th>REASON</th><th>ACTION</th></tr></thead><tbody>
              {holidays.map(holiday => <tr key={holiday.id}><td>{holiday.date}</td><td>{holiday.reason || 'Kitchen closed'}</td><td><button className="outline-btn" onClick={() => removeRecord(`/provider/holidays/${holiday.id}/`, 'Holiday removed.')}>Remove</button></td></tr>)}
            </tbody></table> : <p>No holidays recorded.</p>}
          </section>
        </>
      </AsyncState>
    </div>
  )
}
