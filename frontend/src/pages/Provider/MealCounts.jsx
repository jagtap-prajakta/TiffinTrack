import { useEffect, useState } from 'react'
import api from '../services/api'

function MealCounts() {
  const [date, setDate] = useState(
    new Date().toISOString().split('T')[0]
  )

  const [counts, setCounts] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchCounts()
  }, [date])

  const fetchCounts = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get(
        `/meals/provider/meal-counts/?date=${date}`
      )

      setCounts(response.data)
    } catch (err) {
      setCounts(null)
      setError(
        err.response?.data?.detail ||
        'Unable to load meal preparation counts.'
      )
    } finally {
      setLoading(false)
    }
  }

  const lunchSubscribed = Number(counts?.lunch_subscribed || 0)
  const dinnerSubscribed = Number(counts?.dinner_subscribed || 0)

  const lunchSkips = Number(counts?.lunch_skips || 0)
  const dinnerSkips = Number(counts?.dinner_skips || 0)

  const lunchPrepare = Math.max(0, lunchSubscribed - lunchSkips)
  const dinnerPrepare = Math.max(0, dinnerSubscribed - dinnerSkips)

  const totalMeals = lunchPrepare + dinnerPrepare

  const formatDate = (value) => {
    return new Date(`${value}T00:00:00`).toLocaleDateString(
      'en-IN',
      {
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric'
      }
    )
  }

  return (
    <div className="provider-meal-counts">

      <style>{`
        .provider-meal-counts {
          width: 100%;
          color: #244b3b;
        }

        .counts-heading {
          margin-bottom: 22px;
        }

        .counts-heading h1 {
          font-size: 22px;
          font-weight: 600;
          margin: 0 0 6px;
        }

        .counts-heading p {
          color: #89948c;
          font-size: 11px;
          margin: 0;
        }

        .counts-date-card {
          background: white;
          border-radius: 11px;
          padding: 17px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          flex-wrap: wrap;
          margin-bottom: 17px;
        }

        .counts-date-card label {
          font-size: 10px;
          color: #829087;
          display: block;
          margin-bottom: 7px;
        }

        .counts-date-input {
          padding: 10px 12px;
          border: 1px solid #e8ebe5;
          border-radius: 7px;
          background: #f5f6f1;
          color: #18513e;
          font-size: 11px;
        }

        .counts-date-display {
          color: #89948c;
          font-size: 10px;
        }

        .counts-refresh {
          border: none;
          border-radius: 7px;
          background: #18513e;
          color: white;
          padding: 11px 17px;
          font-size: 10px;
          cursor: pointer;
        }

        .counts-summary {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 15px;
          margin-bottom: 17px;
        }

        .counts-summary-card {
          background: white;
          padding: 19px;
          border-radius: 11px;
        }

        .counts-summary-card.primary {
          background: #18513e;
          color: white;
        }

        .counts-summary-label {
          font-size: 10px;
          color: #89948c;
          margin-bottom: 12px;
        }

        .counts-summary-card.primary .counts-summary-label {
          color: #c7d9cf;
        }

        .counts-summary-value {
          font-size: 26px;
          font-weight: 600;
        }

        .counts-summary-note {
          font-size: 9px;
          color: #89948c;
          margin-top: 8px;
        }

        .counts-summary-card.primary .counts-summary-note {
          color: #c7d9cf;
        }

        .counts-section {
          background: white;
          border-radius: 11px;
          padding: 19px;
          margin-bottom: 17px;
        }

        .counts-section h2 {
          font-size: 14px;
          margin: 0 0 18px;
        }

        .counts-table-wrapper {
          overflow-x: auto;
        }

        .counts-table {
          width: 100%;
          border-collapse: collapse;
          min-width: 550px;
        }

        .counts-table th {
          background: #f5f6f1;
          color: #829087;
          text-align: left;
          font-size: 9px;
          font-weight: 500;
          padding: 13px 12px;
        }

        .counts-table td {
          padding: 16px 12px;
          border-bottom: 1px solid #edf0eb;
          font-size: 11px;
        }

        .counts-meal-name {
          font-weight: 600;
          color: #244b3b;
        }

        .counts-final {
          color: #18513e;
          font-weight: 600;
          font-size: 14px !important;
        }

        .counts-total-panel {
          background: #eaf2e9;
          padding: 19px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
        }

        .counts-total-panel span {
          font-size: 11px;
          color: #526c5b;
        }

        .counts-total-panel strong {
          font-size: 24px;
          color: #18513e;
        }

        .counts-alert {
          background: #f9ece7;
          color: #a35c47;
          padding: 12px;
          border-radius: 7px;
          font-size: 10px;
          margin-bottom: 15px;
        }

        .counts-loading,
        .counts-empty {
          text-align: center;
          padding: 28px;
          color: #89948c;
          font-size: 10px;
        }

        @media (max-width: 650px) {
          .counts-summary {
            grid-template-columns: 1fr;
          }

          .counts-section {
            padding: 14px;
          }
        }
      `}</style>

      {/* HEADING */}
      <div className="counts-heading">
        <h1>Meal counts</h1>
        <p>
          Know exactly how much to prepare for each meal service.
        </p>
      </div>

      {/* DATE FILTER */}
      <div className="counts-date-card">

        <div>
          <label>Select service date</label>

          <input
            className="counts-date-input"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <div className="counts-date-display">
          {formatDate(date)}
        </div>

        <button
          className="counts-refresh"
          onClick={fetchCounts}
        >
          Refresh counts
        </button>

      </div>

      {error && (
        <div className="counts-alert">
          {error}
        </div>
      )}

      {loading ? (

        <div className="counts-loading">
          Loading meal counts...
        </div>

      ) : (

        <>
          {/* SUMMARY */}
          <div className="counts-summary">

            <div className="counts-summary-card primary">
              <div className="counts-summary-label">
                Total meals to prepare
              </div>

              <div className="counts-summary-value">
                {counts ? totalMeals : '—'}
              </div>

              <div className="counts-summary-note">
                Lunch + Dinner
              </div>
            </div>

            <div className="counts-summary-card">
              <div className="counts-summary-label">
                Lunch preparation
              </div>

              <div className="counts-summary-value">
                {counts ? lunchPrepare : '—'}
              </div>

              <div className="counts-summary-note">
                After approved skips
              </div>
            </div>

            <div className="counts-summary-card">
              <div className="counts-summary-label">
                Dinner preparation
              </div>

              <div className="counts-summary-value">
                {counts ? dinnerPrepare : '—'}
              </div>

              <div className="counts-summary-note">
                After approved skips
              </div>
            </div>

          </div>

          {/* COUNTS TABLE */}
          <div className="counts-section">

            <h2>Daily preparation breakdown</h2>

            {counts ? (

              <div className="counts-table-wrapper">

                <table className="counts-table">

                  <thead>
                    <tr>
                      <th>MEAL TYPE</th>
                      <th>SUBSCRIBED</th>
                      <th>APPROVED SKIPS</th>
                      <th>TO PREPARE</th>
                    </tr>
                  </thead>

                  <tbody>

                    <tr>
                      <td className="counts-meal-name">
                        Lunch
                      </td>

                      <td>{lunchSubscribed}</td>

                      <td>{lunchSkips}</td>

                      <td className="counts-final">
                        {lunchPrepare}
                      </td>
                    </tr>

                    <tr>
                      <td className="counts-meal-name">
                        Dinner
                      </td>

                      <td>{dinnerSubscribed}</td>

                      <td>{dinnerSkips}</td>

                      <td className="counts-final">
                        {dinnerPrepare}
                      </td>
                    </tr>

                  </tbody>

                </table>

              </div>

            ) : (

              <div className="counts-empty">
                Meal preparation information is not available.
              </div>

            )}

          </div>

          {/* TOTAL */}
          <div className="counts-total-panel">

            <span>
              Total meals required for this service date
            </span>

            <strong>
              {counts ? totalMeals : '—'}
            </strong>

          </div>

        </>

      )}

    </div>
  )
}

export default MealCounts