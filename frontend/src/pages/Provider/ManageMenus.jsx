import { useEffect, useState } from 'react'
import api from '../services/api'

function ManageMenus() {
  const [menus, setMenus] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [searchDate, setSearchDate] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)

  const emptyForm = {
    date: new Date().toISOString().split('T')[0],
    breakfast_available: false,
    breakfast_menu: '',
    lunch_available: true,
    lunch_menu: '',
    dinner_available: true,
    dinner_menu: ''
  }

  const [form, setForm] = useState(emptyForm)

  useEffect(() => {
    fetchMenus()
  }, [])

  const fetchMenus = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/provider/daily-menus/')

      const data = response.data

      setMenus(
        Array.isArray(data)
          ? data
          : data.results || []
      )
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to load daily menus.'
      )
    } finally {
      setLoading(false)
    }
  }

  const openCreateForm = () => {
    setForm(emptyForm)
    setEditingId(null)
    setError('')
    setMessage('')
    setShowForm(true)
  }

  const openEditForm = (menu) => {
    setForm({
      date: menu.date,
      breakfast_available: menu.breakfast_available,
      breakfast_menu: menu.breakfast_menu || '',
      lunch_available: menu.lunch_available,
      lunch_menu: menu.lunch_menu || '',
      dinner_available: menu.dinner_available,
      dinner_menu: menu.dinner_menu || ''
    })

    setEditingId(menu.id)
    setError('')
    setMessage('')
    setShowForm(true)
  }

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target

    setForm({
      ...form,
      [name]: type === 'checkbox' ? checked : value
    })
  }

  const saveMenu = async (e) => {
    e.preventDefault()

    if (
      !form.breakfast_available &&
      !form.lunch_available &&
      !form.dinner_available
    ) {
      setError('Select at least one available meal.')
      return
    }

    if (
      (form.breakfast_available && !form.breakfast_menu.trim()) ||
      (form.lunch_available && !form.lunch_menu.trim()) ||
      (form.dinner_available && !form.dinner_menu.trim())
    ) {
      setError('Enter a menu for every available meal.')
      return
    }

    try {
      setSaving(true)
      setError('')
      setMessage('')

      if (editingId) {
        await api.put(
          `/provider/daily-menus/${editingId}/`,
          form
        )
      } else {
        await api.post('/provider/daily-menus/', form)
      }

      setMessage(
        editingId
          ? 'Daily menu updated successfully.'
          : 'Daily menu created successfully.'
      )

      setShowForm(false)
      setForm(emptyForm)
      setEditingId(null)

      await fetchMenus()
    } catch (err) {
      const data = err.response?.data

      setError(
        typeof data === 'object'
          ? Object.values(data).flat().join(' ')
          : 'Unable to save daily menu.'
      )
    } finally {
      setSaving(false)
    }
  }

  const deleteMenu = async (menu) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete the menu for ${menu.date}?`
    )

    if (!confirmDelete) return

    try {
      setError('')
      setMessage('')

      await api.delete(
        `/provider/daily-menus/${menu.id}/`
      )

      setMessage('Daily menu deleted successfully.')

      await fetchMenus()
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to delete daily menu.'
      )
    }
  }

  const filteredMenus = menus.filter((menu) => {
    return !searchDate || menu.date === searchDate
  })

  const formatDate = (date) => {
    if (!date) return '-'

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      'en-IN',
      {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }
    )
  }

  const getMealSummary = (menu) => {
    const meals = []

    if (menu.breakfast_available) meals.push('Breakfast')
    if (menu.lunch_available) meals.push('Lunch')
    if (menu.dinner_available) meals.push('Dinner')

    return meals.join(', ') || 'No meals available'
  }

  return (
    <div className="manage-menus">

      <style>{`
        .manage-menus {
          width: 100%;
          color: #244b3b;
        }

        .menus-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 14px;
          margin-bottom: 22px;
        }

        .menus-heading h1 {
          font-size: 22px;
          font-weight: 600;
          margin: 0 0 6px;
        }

        .menus-heading p {
          font-size: 11px;
          color: #89948c;
          margin: 0;
        }

        .menus-primary-button {
          background: #18513e;
          color: white;
          border: none;
          border-radius: 7px;
          padding: 11px 17px;
          font-size: 10px;
          font-weight: 600;
          cursor: pointer;
        }

        .menus-card {
          background: white;
          border-radius: 11px;
          padding: 19px;
          margin-bottom: 17px;
        }

        .menus-summary {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 14px;
        }

        .menus-summary-label {
          color: #89948c;
          font-size: 10px;
          margin-bottom: 10px;
        }

        .menus-summary-value {
          font-size: 23px;
          font-weight: 600;
        }

        .menus-toolbar {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
          margin-bottom: 18px;
        }

        .menus-toolbar label {
          font-size: 10px;
          color: #829087;
        }

        .menus-input {
          background: #f5f6f1;
          border: 1px solid #e8ebe5;
          border-radius: 7px;
          padding: 10px 12px;
          font-size: 10px;
          color: #244b3b;
          outline: none;
        }

        .menus-table-wrapper {
          overflow-x: auto;
        }

        .menus-table {
          width: 100%;
          min-width: 700px;
          border-collapse: collapse;
        }

        .menus-table th {
          text-align: left;
          padding: 12px 10px;
          background: #f5f6f1;
          color: #829087;
          font-size: 9px;
          font-weight: 500;
        }

        .menus-table td {
          padding: 14px 10px;
          border-bottom: 1px solid #edf0eb;
          font-size: 10px;
        }

        .menus-date {
          font-weight: 600;
          color: #244b3b;
        }

        .menus-meal-tags {
          display: flex;
          gap: 5px;
          flex-wrap: wrap;
        }

        .menus-tag {
          background: #eaf2e9;
          color: #18513e;
          border-radius: 5px;
          padding: 5px 8px;
          font-size: 8px;
        }

        .menus-action {
          border: none;
          border-radius: 6px;
          background: #eaf2e9;
          color: #18513e;
          padding: 7px 10px;
          font-size: 9px;
          cursor: pointer;
          margin-right: 5px;
        }

        .menus-delete {
          background: #f9ece7;
          color: #a35c47;
        }

        .menus-empty {
          text-align: center;
          padding: 28px !important;
          color: #89948c;
        }

        .menus-alert {
          padding: 11px 14px;
          border-radius: 7px;
          font-size: 10px;
          margin-bottom: 14px;
        }

        .menus-alert.error {
          background: #f9ece7;
          color: #a35c47;
        }

        .menus-alert.success {
          background: #e8f2e9;
          color: #18513e;
        }

        .menus-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.4);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          z-index: 1000;
        }

        .menus-modal {
          background: white;
          width: 100%;
          max-width: 570px;
          max-height: 90vh;
          overflow-y: auto;
          border-radius: 12px;
          padding: 24px;
        }

        .menus-modal h2 {
          font-size: 17px;
          margin: 0 0 18px;
        }

        .menus-form-field {
          margin-bottom: 15px;
        }

        .menus-form-field label {
          display: block;
          font-size: 10px;
          font-weight: 600;
          margin-bottom: 7px;
        }

        .menus-form-field input[type="date"],
        .menus-form-field textarea {
          width: 100%;
          box-sizing: border-box;
          padding: 11px;
          border: 1px solid #e8ebe5;
          background: #f5f6f1;
          border-radius: 7px;
          font-family: inherit;
          font-size: 10px;
        }

        .menus-form-field textarea {
          min-height: 65px;
          resize: vertical;
        }

        .menus-availability {
          display: flex;
          align-items: center;
          gap: 15px;
          flex-wrap: wrap;
          padding: 12px;
          background: #f5f6f1;
          border-radius: 7px;
          margin-bottom: 12px;
        }

        .menus-availability label {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 10px;
        }

        .menus-modal-actions {
          display: flex;
          gap: 10px;
          margin-top: 18px;
        }

        .menus-cancel {
          border: none;
          border-radius: 7px;
          background: #edf0eb;
          color: #40574a;
          padding: 11px 16px;
          font-size: 10px;
          cursor: pointer;
        }

        @media (max-width: 650px) {
          .menus-summary {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      {/* HEADING */}
      <div className="menus-heading">

        <div>
          <h1>Manage menus</h1>
          <p>
            Create and maintain your daily meal menus.
          </p>
        </div>

        <button
          className="menus-primary-button"
          onClick={openCreateForm}
        >
          + Add daily menu
        </button>

      </div>

      {error && (
        <div className="menus-alert error">
          {error}
        </div>
      )}

      {message && (
        <div className="menus-alert success">
          {message}
        </div>
      )}

      {/* SUMMARY */}
      <div className="menus-summary">

        <div className="menus-card">
          <div className="menus-summary-label">
            Total menu records
          </div>
          <div className="menus-summary-value">
            {menus.length}
          </div>
        </div>

        <div className="menus-card">
          <div className="menus-summary-label">
            Menus with lunch
          </div>
          <div className="menus-summary-value">
            {menus.filter((menu) => menu.lunch_available).length}
          </div>
        </div>

        <div className="menus-card">
          <div className="menus-summary-label">
            Menus with dinner
          </div>
          <div className="menus-summary-value">
            {menus.filter((menu) => menu.dinner_available).length}
          </div>
        </div>

      </div>

      {/* MENU RECORDS */}
      <div className="menus-card">

        <div className="menus-toolbar">

          <label>Filter by service date</label>

          <input
            type="date"
            className="menus-input"
            value={searchDate}
            onChange={(e) => setSearchDate(e.target.value)}
          />

          <button
            className="menus-action"
            onClick={() => setSearchDate('')}
          >
            Clear filter
          </button>

          <button
            className="menus-action"
            onClick={fetchMenus}
          >
            Refresh
          </button>

        </div>

        <div className="menus-table-wrapper">

          <table className="menus-table">

            <thead>
              <tr>
                <th>SERVICE DATE</th>
                <th>AVAILABLE MEALS</th>
                <th>BREAKFAST MENU</th>
                <th>LUNCH MENU</th>
                <th>DINNER MENU</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (

                <tr>
                  <td colSpan="6" className="menus-empty">
                    Loading menus...
                  </td>
                </tr>

              ) : filteredMenus.length === 0 ? (

                <tr>
                  <td colSpan="6" className="menus-empty">
                    No daily menus found.
                  </td>
                </tr>

              ) : (

                filteredMenus.map((menu) => (

                  <tr key={menu.id}>

                    <td className="menus-date">
                      {formatDate(menu.date)}
                    </td>

                    <td>
                      <div className="menus-meal-tags">
                        {getMealSummary(menu)}
                      </div>
                    </td>

                    <td>
                      {menu.breakfast_available
                        ? menu.breakfast_menu
                        : 'Unavailable'}
                    </td>

                    <td>
                      {menu.lunch_available
                        ? menu.lunch_menu
                        : 'Unavailable'}
                    </td>

                    <td>
                      {menu.dinner_available
                        ? menu.dinner_menu
                        : 'Unavailable'}
                    </td>

                    <td>
                      <button
                        className="menus-action"
                        onClick={() => openEditForm(menu)}
                      >
                        Edit
                      </button>

                      <button
                        className="menus-action menus-delete"
                        onClick={() => deleteMenu(menu)}
                      >
                        Delete
                      </button>
                    </td>

                  </tr>

                ))

              )}

            </tbody>

          </table>

        </div>

      </div>

      {/* ADD / EDIT MENU FORM */}
      {showForm && (

        <div className="menus-overlay">

          <div className="menus-modal">

            <h2>
              {editingId ? 'Edit daily menu' : 'Add daily menu'}
            </h2>

            <form onSubmit={saveMenu}>

              <div className="menus-form-field">
                <label>Service date</label>

                <input
                  type="date"
                  name="date"
                  value={form.date}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="menus-availability">

                <label>
                  <input
                    type="checkbox"
                    name="breakfast_available"
                    checked={form.breakfast_available}
                    onChange={handleChange}
                  />
                  Breakfast available
                </label>

                <label>
                  <input
                    type="checkbox"
                    name="lunch_available"
                    checked={form.lunch_available}
                    onChange={handleChange}
                  />
                  Lunch available
                </label>

                <label>
                  <input
                    type="checkbox"
                    name="dinner_available"
                    checked={form.dinner_available}
                    onChange={handleChange}
                  />
                  Dinner available
                </label>

              </div>

              <div className="menus-form-field">
                <label>Breakfast menu</label>

                <textarea
                  name="breakfast_menu"
                  value={form.breakfast_menu}
                  onChange={handleChange}
                  disabled={!form.breakfast_available}
                  placeholder="Enter breakfast menu..."
                />
              </div>

              <div className="menus-form-field">
                <label>Lunch menu</label>

                <textarea
                  name="lunch_menu"
                  value={form.lunch_menu}
                  onChange={handleChange}
                  disabled={!form.lunch_available}
                  placeholder="Enter lunch menu..."
                />
              </div>

              <div className="menus-form-field">
                <label>Dinner menu</label>

                <textarea
                  name="dinner_menu"
                  value={form.dinner_menu}
                  onChange={handleChange}
                  disabled={!form.dinner_available}
                  placeholder="Enter dinner menu..."
                />
              </div>

              <div className="menus-modal-actions">

                <button
                  type="submit"
                  className="menus-primary-button"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save menu'}
                </button>

                <button
                  type="button"
                  className="menus-cancel"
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

export default ManageMenus