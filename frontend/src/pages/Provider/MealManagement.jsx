import { useEffect, useState } from 'react'
import api from '../services/api'

function MealManagement() {
  const [date, setDate] = useState(
    new Date().toISOString().split('T')[0]
  )

  const [lunchMenu, setLunchMenu] = useState('')
  const [dinnerMenu, setDinnerMenu] = useState('')

  const [lunchAvailable, setLunchAvailable] = useState(true)
  const [dinnerAvailable, setDinnerAvailable] = useState(true)

  const [counts, setCounts] = useState(null)
  const [approvedSkips, setApprovedSkips] = useState([])

  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [published, setPublished] = useState(false)

  useEffect(() => {
    fetchMealData()
  }, [date])

  const fetchMealData = async () => {
    try {
      setLoading(true)
      setError('')
      setMessage('')

      const response = await api.get(
        `/meals/provider/daily-menus/?date=${date}`
      )

      const data = response.data

      setLunchMenu(data.lunch_menu || '')
      setDinnerMenu(data.dinner_menu || '')

      setLunchAvailable(data.lunch_available ?? true)
      setDinnerAvailable(data.dinner_available ?? true)

      setCounts(data.counts || null)
      setApprovedSkips(data.approved_skips || [])

      setPublished(data.status === 'Published')
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to load meal information for this date.'
      )
    } finally {
      setLoading(false)
    }
  }

  const saveMenu = async () => {
    try {
      setSaving(true)
      setError('')
      setMessage('')

      const payload = {
        date,
        lunch_menu: lunchMenu,
        dinner_menu: dinnerMenu,
        lunch_available: lunchAvailable,
        dinner_available: dinnerAvailable
      }

      await api.post(
        '/meals/provider/daily-menus/',
        payload
      )

      setPublished(true)
      setMessage('Menu saved and published successfully.')

      await fetchMealData()
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to save the menu. Please try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  const formatDate = (value) => {
    if (!value) return '-'

    return new Date(value).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short'
    })
  }

  const lunchSubscribed = Number(counts?.lunch_subscribed || 0)
  const dinnerSubscribed = Number(counts?.dinner_subscribed || 0)

  const lunchSkips = Number(counts?.lunch_skips || 0)
  const dinnerSkips = Number(counts?.dinner_skips || 0)

  const lunchPrepare = lunchAvailable
    ? Math.max(0, lunchSubscribed - lunchSkips)
    : 0

  const dinnerPrepare = dinnerAvailable
    ? Math.max(0, dinnerSubscribed - dinnerSkips)
    : 0

  const totalPrepare = lunchPrepare + dinnerPrepare

  return (
    <div className="meal-management">

      <style>{`
        .meal-management {
          color: #214b3b;
          width: 100%;
        }

        .meal-heading {
          margin-bottom: 20px;
        }

        .meal-heading h1 {
          font-size: 22px;
          margin: 0 0 6px;
          font-weight: 600;
        }

        .meal-heading p {
          color: #89948c;
          font-size: 11px;
          margin: 0;
        }

        .meal-date-bar {
          display: flex;
          align-items: center;
          gap: 18px;
          background: #ffffff;
          border-radius: 10px;
          padding: 11px 15px;
          margin-bottom: 16px;
          flex-wrap: wrap;
        }

        .meal-date-label {
          font-size: 10px;
          color: #829087;
        }

        .meal-date-input {
          background: #eaf2e9;
          color: #18513e;
          border: none;
          border-radius: 7px;
          padding: 10px;
          font-size: 11px;
          outline: none;
        }

        .meal-local-time {
          color: #89948c;
          font-size: 9px;
          flex: 1;
        }

        .meal-save-button {
          background: #18513e;
          color: white;
          border: none;
          border-radius: 7px;
          padding: 11px 22px;
          font-size: 10px;
          font-weight: 600;
          cursor: pointer;
        }

        .meal-save-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .meal-main-grid {
          display: grid;
          grid-template-columns: 1.7fr 1fr;
          gap: 16px;
          margin-bottom: 16px;
        }

        .meal-white-card {
          background: white;
          border-radius: 12px;
          padding: 18px;
        }

        .meal-card-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin-bottom: 7px;
        }

        .meal-card-heading h2 {
          font-size: 15px;
          font-weight: 600;
          margin: 0;
        }

        .meal-published {
          background: #e8f2e9;
          color: #18513e;
          border-radius: 20px;
          padding: 6px 13px;
          font-size: 9px;
        }

        .meal-subtitle {
          font-size: 9px;
          color: #89948c;
          margin-bottom: 18px;
        }

        .meal-field {
          margin-bottom: 15px;
        }

        .meal-field label {
          display: block;
          font-size: 10px;
          margin-bottom: 7px;
          font-weight: 600;
        }

        .meal-field textarea {
          width: 100%;
          min-height: 58px;
          background: #f5f6f1;
          border: 1px solid transparent;
          border-radius: 7px;
          padding: 12px;
          font-family: inherit;
          font-size: 10px;
          color: #354c40;
          resize: vertical;
          outline: none;
        }

        .meal-field textarea:focus {
          border-color: #9dbda5;
          background: #ffffff;
        }

        .meal-availability {
          display: flex;
          align-items: center;
          gap: 30px;
          flex-wrap: wrap;
          margin-top: 18px;
        }

        .meal-toggle-group {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 10px;
        }

        .meal-toggle {
          border: none;
          border-radius: 20px;
          min-width: 42px;
          padding: 6px 12px;
          font-size: 9px;
          font-weight: 600;
          cursor: pointer;
        }

        .meal-toggle.on {
          background: #e8f2e9;
          color: #18513e;
        }

        .meal-toggle.off {
          background: #f8e8e5;
          color: #a14c42;
        }

        .meal-cutoff {
          color: #89948c;
          font-size: 9px;
          margin-left: auto;
        }

        .meal-count-card {
          background: #18513e;
          color: #ffffff;
          border-radius: 12px;
          padding: 19px;
        }

        .meal-count-card h2 {
          font-size: 15px;
          font-weight: 600;
          margin: 0 0 15px;
        }

        .meal-count-caption {
          font-size: 8px;
          color: #c7d9cf;
          margin-bottom: 22px;
        }

        .meal-count-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 9px;
        }

        .meal-count-table th {
          text-align: center;
          color: #c7d9cf;
          font-weight: 400;
          padding-bottom: 13px;
        }

        .meal-count-table th:first-child,
        .meal-count-table td:first-child {
          text-align: left;
        }

        .meal-count-table td {
          padding: 9px 0;
          color: #d7e4dc;
          text-align: center;
        }

        .meal-count-table .prepare-row {
          border-top: 1px solid #477561;
          font-weight: bold;
        }

        .meal-count-table .prepare-row td {
          color: white;
          font-size: 13px;
          padding-top: 13px;
        }

        .meal-total {
          margin-top: 20px;
          font-size: 13px;
          font-weight: 600;
        }

        .meal-total small {
          display: block;
          margin-top: 7px;
          font-size: 8px;
          font-weight: 400;
          color: #c7d9cf;
        }

        .meal-skips-card {
          background: #ffffff;
          border-radius: 12px;
          padding: 18px;
        }

        .meal-skips-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin-bottom: 17px;
        }

        .meal-skips-header h2 {
          margin: 0;
          font-size: 15px;
        }

        .meal-skips-header span {
          color: #89948c;
          font-size: 9px;
        }

        .meal-skips-table-wrapper {
          overflow-x: auto;
        }

        .meal-skips-table {
          width: 100%;
          border-collapse: collapse;
          min-width: 650px;
        }

        .meal-skips-table th {
          text-align: left;
          color: #829087;
          font-size: 8px;
          font-weight: 500;
          padding: 10px 8px;
        }

        .meal-skips-table td {
          border-bottom: 1px solid #edf0eb;
          padding: 11px 8px;
          font-size: 9px;
        }

        .meal-confirmed {
          background: #e8f2e9;
          color: #18513e;
          border-radius: 7px;
          padding: 6px 12px;
          display: inline-block;
          font-size: 8px;
        }

        .meal-empty {
          text-align: center;
          padding: 25px;
          color: #89948c;
          font-size: 10px;
        }

        .meal-alert {
          padding: 11px 14px;
          margin-bottom: 13px;
          border-radius: 7px;
          font-size: 10px;
        }

        .meal-alert.error {
          color: #a14c42;
          background: #f8e8e5;
        }

        .meal-alert.success {
          color: #18513e;
          background: #e8f2e9;
        }

        @media (max-width: 850px) {
          .meal-main-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 550px) {
          .meal-date-bar {
            gap: 10px;
          }

          .meal-local-time {
            flex-basis: 100%;
          }

          .meal-save-button {
            width: 100%;
          }

          .meal-availability {
            gap: 15px;
          }

          .meal-cutoff {
            margin-left: 0;
            width: 100%;
          }
        }
      `}</style>

      {/* HEADING */}
      <div className="meal-heading">
        <h1>Meal management</h1>
        <p>Keep your menu fresh and your preparation on track.</p>
      </div>

      {/* SERVICE DATE */}
      <div className="meal-date-bar">

        <span className="meal-date-label">
          Service date
        </span>

        <input
          className="meal-date-input"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />

        <span className="meal-local-time">
          Provider kitchen · Local time (IST)
        </span>

        <button
          className="meal-save-button"
          onClick={saveMenu}
          disabled={saving || loading}
        >
          {saving ? 'Saving...' : 'Save & publish'}
        </button>

      </div>

      {error && (
        <div className="meal-alert error">
          {error}
        </div>
      )}

      {message && (
        <div className="meal-alert success">
          {message}
        </div>
      )}

      {/* MENU AND COUNTS */}
      <div className="meal-main-grid">

        <div className="meal-white-card">

          <div className="meal-card-heading">
            <h2>What's cooking today?</h2>

            <span className="meal-published">
              {published ? 'Published' : 'Draft'}
            </span>
          </div>

          <div className="meal-subtitle">
            Updates are visible to all enrolled students.
          </div>

          {loading ? (
            <div className="meal-empty">
              Loading menu information...
            </div>
          ) : (
            <>
              <div className="meal-field">
                <label>Lunch menu</label>

                <textarea
                  placeholder="Enter today's lunch menu..."
                  value={lunchMenu}
                  onChange={(e) => {
                    setLunchMenu(e.target.value)
                    setPublished(false)
                  }}
                />
              </div>

              <div className="meal-field">
                <label>Dinner menu</label>

                <textarea
                  placeholder="Enter today's dinner menu..."
                  value={dinnerMenu}
                  onChange={(e) => {
                    setDinnerMenu(e.target.value)
                    setPublished(false)
                  }}
                />
              </div>

              <div className="meal-availability">

                <div className="meal-toggle-group">
                  <span>Lunch available</span>

                  <button
                    className={`meal-toggle ${lunchAvailable ? 'on' : 'off'}`}
                    onClick={() => {
                      setLunchAvailable(!lunchAvailable)
                      setPublished(false)
                    }}
                  >
                    {lunchAvailable ? 'On' : 'Off'}
                  </button>
                </div>

                <div className="meal-toggle-group">
                  <span>Dinner available</span>

                  <button
                    className={`meal-toggle ${dinnerAvailable ? 'on' : 'off'}`}
                    onClick={() => {
                      setDinnerAvailable(!dinnerAvailable)
                      setPublished(false)
                    }}
                  >
                    {dinnerAvailable ? 'On' : 'Off'}
                  </button>
                </div>

                <span className="meal-cutoff">
                  Cutoffs: 9 AM / 5 PM
                </span>

              </div>
            </>
          )}

        </div>

        {/* PREPARATION COUNTS */}
        <div className="meal-count-card">

          <h2>Prepare with confidence.</h2>

          <div className="meal-count-caption">
            TODAY'S FINAL COUNTS
          </div>

          <table className="meal-count-table">

            <thead>
              <tr>
                <th></th>
                <th>LUNCH</th>
                <th>DINNER</th>
              </tr>
            </thead>

            <tbody>

              <tr>
                <td>Subscribed</td>
                <td>{counts ? lunchSubscribed : '—'}</td>
                <td>{counts ? dinnerSubscribed : '—'}</td>
              </tr>

              <tr>
                <td>Approved skips</td>
                <td>{counts ? `− ${lunchSkips}` : '—'}</td>
                <td>{counts ? `− ${dinnerSkips}` : '—'}</td>
              </tr>

              <tr className="prepare-row">
                <td>To prepare</td>
                <td>{counts ? lunchPrepare : '—'}</td>
                <td>{counts ? dinnerPrepare : '—'}</td>
              </tr>

            </tbody>

          </table>

          <div className="meal-total">
            {counts ? `${totalPrepare} meals total` : '— meals total'}

            <small>
              {counts
                ? 'Based on subscriptions and approved skips.'
                : 'Preparation counts will appear when data is available.'}
            </small>
          </div>

        </div>

      </div>

      {/* APPROVED SKIPS */}
      <div className="meal-skips-card">

        <div className="meal-skips-header">

          <h2>Approved skips · Today</h2>

          <span>
            {approvedSkips.length} meals excluded from preparation
          </span>

        </div>

        <div className="meal-skips-table-wrapper">

          <table className="meal-skips-table">

            <thead>
              <tr>
                <th>STUDENT</th>
                <th>MEAL</th>
                <th>REQUESTED</th>
                <th>REASON</th>
                <th>STATUS</th>
              </tr>
            </thead>

            <tbody>

              {approvedSkips.length === 0 ? (

                <tr>
                  <td colSpan="5" className="meal-empty">
                    {loading
                      ? 'Loading approved skips...'
                      : 'No approved meal skips found for this date.'}
                  </td>
                </tr>

              ) : (

                approvedSkips.map((skip, index) => (

                  <tr key={skip.id || index}>

                    <td>
                      {skip.student_name || skip.student_email || '-'}
                    </td>

                    <td>{skip.meal_type || '-'}</td>

                    <td>{formatDate(skip.requested_at)}</td>

                    <td>{skip.reason || '-'}</td>

                    <td>
                      <span className="meal-confirmed">
                        {skip.status || 'Confirmed'}
                      </span>
                    </td>

                  </tr>

                ))

              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  )
}

export default MealManagement