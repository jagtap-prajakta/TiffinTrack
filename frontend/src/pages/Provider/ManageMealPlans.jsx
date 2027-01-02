import { useEffect, useState } from 'react'
import api from '../services/api'

function ManageMealPlans() {
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)

  const emptyForm = {
    name: '',
    description: '',
    duration_type: 'Monthly',
    price: '',
    breakfast_price: '0',
    lunch_price: '',
    dinner_price: '',
    includes_breakfast: false,
    includes_lunch: true,
    includes_dinner: true,
    is_active: true
  }

  const [form, setForm] = useState(emptyForm)

  useEffect(() => {
    fetchPlans()
  }, [])

  const fetchPlans = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/provider/meal-plans/')

      setPlans(
        Array.isArray(response.data)
          ? response.data
          : response.data.results || []
      )
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to load meal plans.'
      )
    } finally {
      setLoading(false)
    }
  }

  const openCreateForm = () => {
    setForm(emptyForm)
    setEditingId(null)
    setMessage('')
    setError('')
    setShowForm(true)
  }

  const openEditForm = (plan) => {
    setForm({
      name: plan.name || '',
      description: plan.description || '',
      duration_type: plan.duration_type || 'Monthly',
      price: plan.price || '',
      breakfast_price: plan.breakfast_price || '0',
      lunch_price: plan.lunch_price || '0',
      dinner_price: plan.dinner_price || '0',
      includes_breakfast: plan.includes_breakfast,
      includes_lunch: plan.includes_lunch,
      includes_dinner: plan.includes_dinner,
      is_active: plan.is_active
    })

    setEditingId(plan.id)
    setMessage('')
    setError('')
    setShowForm(true)
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target

    setForm({
      ...form,
      [name]: type === 'checkbox' ? checked : value
    })
  }

  const savePlan = async (e) => {
    e.preventDefault()

    if (
      !form.includes_breakfast &&
      !form.includes_lunch &&
      !form.includes_dinner
    ) {
      setError('Please select at least one meal type.')
      return
    }

    try {
      setSaving(true)
      setError('')
      setMessage('')

      const payload = {
        ...form,
        price: Number(form.price),
        breakfast_price: Number(form.breakfast_price || 0),
        lunch_price: Number(form.lunch_price || 0),
        dinner_price: Number(form.dinner_price || 0)
      }

      if (editingId) {
        await api.put(
          `/provider/meal-plans/${editingId}/`,
          payload
        )
      } else {
        await api.post('/provider/meal-plans/', payload)
      }

      setMessage(
        editingId
          ? 'Meal plan updated successfully.'
          : 'Meal plan created successfully.'
      )

      setShowForm(false)
      setForm(emptyForm)
      setEditingId(null)

      await fetchPlans()
    } catch (err) {
      const data = err.response?.data

      setError(
        typeof data === 'object'
          ? Object.values(data).flat().join(' ')
          : 'Unable to save meal plan.'
      )
    } finally {
      setSaving(false)
    }
  }

  const togglePlanStatus = async (plan) => {
    try {
      setError('')
      setMessage('')

      await api.patch(
        `/provider/meal-plans/${plan.id}/`,
        { is_active: !plan.is_active }
      )

      setMessage(
        plan.is_active
          ? 'Meal plan deactivated.'
          : 'Meal plan activated.'
      )

      await fetchPlans()
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to update meal plan status.'
      )
    }
  }

  const filteredPlans = plans.filter((plan) => {
    const matchesSearch = plan.name
      .toLowerCase()
      .includes(search.toLowerCase())

    const matchesStatus =
      statusFilter === 'All' ||
      (statusFilter === 'Active' && plan.is_active) ||
      (statusFilter === 'Inactive' && !plan.is_active)

    return matchesSearch && matchesStatus
  })

  const formatCurrency = (amount) => {
    return `₹${Number(amount || 0).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`
  }

  return (
    <div className="manage-meal-plans">

      <style>{`
        .manage-meal-plans {
          width: 100%;
          color: #244b3b;
        }

        .plans-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 14px;
          margin-bottom: 22px;
        }

        .plans-heading h1 {
          margin: 0 0 6px;
          font-size: 22px;
          font-weight: 600;
        }

        .plans-heading p {
          color: #89948c;
          font-size: 11px;
          margin: 0;
        }

        .plans-primary-button {
          background: #18513e;
          color: white;
          border: none;
          padding: 11px 17px;
          border-radius: 7px;
          font-size: 10px;
          font-weight: 600;
          cursor: pointer;
        }

        .plans-primary-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .plans-summary {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 14px;
          margin-bottom: 18px;
        }

        .plans-summary-card {
          background: white;
          border-radius: 11px;
          padding: 17px;
        }

        .plans-summary-label {
          font-size: 10px;
          color: #89948c;
          margin-bottom: 10px;
        }

        .plans-summary-value {
          font-size: 23px;
          font-weight: 600;
        }

        .plans-content-card {
          background: white;
          border-radius: 11px;
          padding: 19px;
        }

        .plans-toolbar {
          display: flex;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 17px;
        }

        .plans-search {
          flex: 1;
          min-width: 170px;
        }

        .plans-input,
        .plans-select {
          padding: 10px 12px;
          border: 1px solid #e8ebe5;
          background: #f5f6f1;
          border-radius: 7px;
          font-size: 10px;
          color: #244b3b;
          outline: none;
        }

        .plans-table-wrapper {
          overflow-x: auto;
        }

        .plans-table {
          width: 100%;
          min-width: 760px;
          border-collapse: collapse;
        }

        .plans-table th {
          text-align: left;
          background: #f5f6f1;
          padding: 12px 10px;
          font-size: 9px;
          color: #829087;
          font-weight: 500;
        }

        .plans-table td {
          padding: 14px 10px;
          font-size: 10px;
          border-bottom: 1px solid #edf0eb;
        }

        .plans-name {
          font-weight: 600;
          color: #244b3b;
        }

        .plans-description {
          color: #89948c;
          font-size: 9px;
          margin-top: 5px;
          max-width: 200px;
        }

        .plans-status {
          display: inline-block;
          padding: 6px 10px;
          border-radius: 20px;
          font-size: 8px;
          font-weight: 600;
        }

        .plans-status.active {
          background: #e8f2e9;
          color: #18513e;
        }

        .plans-status.inactive {
          background: #f9ece7;
          color: #a35c47;
        }

        .plans-action {
          border: none;
          background: #eaf2e9;
          color: #18513e;
          border-radius: 6px;
          padding: 7px 11px;
          font-size: 9px;
          cursor: pointer;
          margin-right: 5px;
        }

        .plans-empty {
          text-align: center;
          color: #89948c;
          padding: 28px !important;
        }

        .plans-alert {
          padding: 11px 14px;
          border-radius: 7px;
          margin-bottom: 14px;
          font-size: 10px;
        }

        .plans-alert.error {
          color: #a35c47;
          background: #f9ece7;
        }

        .plans-alert.success {
          color: #18513e;
          background: #e8f2e9;
        }

        .plans-modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.4);
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
          z-index: 1000;
        }

        .plans-modal {
          width: 100%;
          max-width: 570px;
          max-height: 90vh;
          overflow-y: auto;
          background: white;
          padding: 24px;
          border-radius: 12px;
        }

        .plans-modal h2 {
          font-size: 17px;
          margin: 0 0 19px;
        }

        .plans-form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 13px;
        }

        .plans-form-field {
          margin-bottom: 13px;
        }

        .plans-form-field.full {
          grid-column: 1 / -1;
        }

        .plans-form-field label {
          display: block;
          font-size: 10px;
          font-weight: 600;
          margin-bottom: 7px;
        }

        .plans-form-field input,
        .plans-form-field select,
        .plans-form-field textarea {
          width: 100%;
          padding: 10px;
          border: 1px solid #e8ebe5;
          background: #f5f6f1;
          border-radius: 7px;
          box-sizing: border-box;
          font-family: inherit;
          font-size: 10px;
          outline: none;
        }

        .plans-form-field textarea {
          min-height: 65px;
          resize: vertical;
        }

        .plans-checkboxes {
          display: flex;
          flex-wrap: wrap;
          gap: 15px;
          padding: 12px;
          background: #f5f6f1;
          border-radius: 7px;
        }

        .plans-checkboxes label {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 10px;
          font-weight: 400;
          margin: 0;
        }

        .plans-modal-actions {
          display: flex;
          gap: 10px;
          margin-top: 18px;
        }

        .plans-cancel {
          border: none;
          background: #edf0eb;
          color: #40574a;
          padding: 11px 16px;
          border-radius: 7px;
          cursor: pointer;
          font-size: 10px;
        }

        @media (max-width: 650px) {
          .plans-summary {
            grid-template-columns: 1fr;
          }

          .plans-form-grid {
            grid-template-columns: 1fr;
          }

          .plans-form-field.full {
            grid-column: auto;
          }
        }
      `}</style>

      {/* PAGE HEADING */}
      <div className="plans-heading">

        <div>
          <h1>Meal plans</h1>
          <p>Create and manage meal subscriptions for your students.</p>
        </div>

        <button
          className="plans-primary-button"
          onClick={openCreateForm}
        >
          + Create meal plan
        </button>

      </div>

      {error && (
        <div className="plans-alert error">
          {error}
        </div>
      )}

      {message && (
        <div className="plans-alert success">
          {message}
        </div>
      )}

      {/* SUMMARY */}
      <div className="plans-summary">

        <div className="plans-summary-card">
          <div className="plans-summary-label">
            Total meal plans
          </div>
          <div className="plans-summary-value">
            {plans.length}
          </div>
        </div>

        <div className="plans-summary-card">
          <div className="plans-summary-label">
            Active plans
          </div>
          <div className="plans-summary-value">
            {plans.filter((plan) => plan.is_active).length}
          </div>
        </div>

        <div className="plans-summary-card">
          <div className="plans-summary-label">
            Inactive plans
          </div>
          <div className="plans-summary-value">
            {plans.filter((plan) => !plan.is_active).length}
          </div>
        </div>

      </div>

      {/* PLAN TABLE */}
      <div className="plans-content-card">

        <div className="plans-toolbar">

          <input
            className="plans-input plans-search"
            placeholder="Search meal plan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="plans-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All plans</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>

        </div>

        <div className="plans-table-wrapper">

          <table className="plans-table">

            <thead>
              <tr>
                <th>MEAL PLAN</th>
                <th>DURATION</th>
                <th>MEALS INCLUDED</th>
                <th>PRICE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (

                <tr>
                  <td colSpan="6" className="plans-empty">
                    Loading meal plans...
                  </td>
                </tr>

              ) : filteredPlans.length === 0 ? (

                <tr>
                  <td colSpan="6" className="plans-empty">
                    No meal plans found.
                  </td>
                </tr>

              ) : (

                filteredPlans.map((plan) => {

                  const meals = []

                  if (plan.includes_breakfast) meals.push('Breakfast')
                  if (plan.includes_lunch) meals.push('Lunch')
                  if (plan.includes_dinner) meals.push('Dinner')

                  return (
                    <tr key={plan.id}>

                      <td>
                        <div className="plans-name">
                          {plan.name}
                        </div>

                        <div className="plans-description">
                          {plan.description || 'No description'}
                        </div>
                      </td>

                      <td>{plan.duration_type}</td>

                      <td>{meals.join(', ')}</td>

                      <td>{formatCurrency(plan.price)}</td>

                      <td>
                        <span
                          className={`plans-status ${
                            plan.is_active ? 'active' : 'inactive'
                          }`}
                        >
                          {plan.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>

                      <td>

                        <button
                          className="plans-action"
                          onClick={() => openEditForm(plan)}
                        >
                          Edit
                        </button>

                        <button
                          className="plans-action"
                          onClick={() => togglePlanStatus(plan)}
                        >
                          {plan.is_active ? 'Deactivate' : 'Activate'}
                        </button>

                      </td>

                    </tr>
                  )
                })

              )}

            </tbody>

          </table>

        </div>

      </div>

      {/* CREATE / EDIT MODAL */}
      {showForm && (

        <div className="plans-modal-overlay">

          <div className="plans-modal">

            <h2>
              {editingId ? 'Edit meal plan' : 'Create meal plan'}
            </h2>

            <form onSubmit={savePlan}>

              <div className="plans-form-grid">

                <div className="plans-form-field full">
                  <label>Plan name</label>

                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    placeholder="Example: Monthly Lunch & Dinner"
                  />
                </div>

                <div className="plans-form-field full">
                  <label>Description</label>

                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Describe your meal plan..."
                  />
                </div>

                <div className="plans-form-field">
                  <label>Duration</label>

                  <select
                    name="duration_type"
                    value={form.duration_type}
                    onChange={handleChange}
                  >
                    <option value="Daily">Daily</option>
                    <option value="Weekly">Weekly</option>
                    <option value="Monthly">Monthly</option>
                  </select>
                </div>

                <div className="plans-form-field">
                  <label>Total plan price (₹)</label>

                  <input
                    type="number"
                    name="price"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="plans-form-field full">
                  <label>Meals included</label>

                  <div className="plans-checkboxes">

                    <label>
                      <input
                        type="checkbox"
                        name="includes_breakfast"
                        checked={form.includes_breakfast}
                        onChange={handleChange}
                      />
                      Breakfast
                    </label>

                    <label>
                      <input
                        type="checkbox"
                        name="includes_lunch"
                        checked={form.includes_lunch}
                        onChange={handleChange}
                      />
                      Lunch
                    </label>

                    <label>
                      <input
                        type="checkbox"
                        name="includes_dinner"
                        checked={form.includes_dinner}
                        onChange={handleChange}
                      />
                      Dinner
                    </label>

                  </div>
                </div>

                <div className="plans-form-field">
                  <label>Breakfast price (₹)</label>

                  <input
                    type="number"
                    name="breakfast_price"
                    min="0"
                    step="0.01"
                    value={form.breakfast_price}
                    onChange={handleChange}
                  />
                </div>

                <div className="plans-form-field">
                  <label>Lunch price (₹)</label>

                  <input
                    type="number"
                    name="lunch_price"
                    min="0"
                    step="0.01"
                    value={form.lunch_price}
                    onChange={handleChange}
                  />
                </div>

                <div className="plans-form-field">
                  <label>Dinner price (₹)</label>

                  <input
                    type="number"
                    name="dinner_price"
                    min="0"
                    step="0.01"
                    value={form.dinner_price}
                    onChange={handleChange}
                  />
                </div>

              </div>

              <div className="plans-modal-actions">

                <button
                  type="submit"
                  className="plans-primary-button"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save meal plan'}
                </button>

                <button
                  type="button"
                  className="plans-cancel"
                  onClick={() => setShowForm(false)}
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

export default ManageMealPlans