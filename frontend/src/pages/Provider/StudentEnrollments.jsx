import { useState } from 'react'

function StudentEnrollments() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')

  return (
    <div className="provider-enrollments">

      <style>{`
        .provider-enrollments {
          width: 100%;
          color: #244b3b;
        }

        .enrollment-heading {
          margin-bottom: 22px;
        }

        .enrollment-heading h1 {
          font-size: 22px;
          font-weight: 600;
          margin: 0 0 6px;
        }

        .enrollment-heading p {
          font-size: 11px;
          color: #89948c;
          margin: 0;
        }

        .enrollment-summary {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 15px;
          margin-bottom: 18px;
        }

        .enrollment-card {
          background: white;
          padding: 18px;
          border-radius: 11px;
        }

        .enrollment-card-label {
          color: #89948c;
          font-size: 10px;
          margin-bottom: 12px;
        }

        .enrollment-card-value {
          color: #244b3b;
          font-size: 23px;
          font-weight: 600;
        }

        .enrollment-records {
          background: white;
          border-radius: 11px;
          padding: 19px;
        }

        .enrollment-records-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
          margin-bottom: 18px;
        }

        .enrollment-records-heading h2 {
          font-size: 14px;
          margin: 0;
        }

        .enrollment-filters {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 18px;
        }

        .enrollment-input,
        .enrollment-select {
          padding: 10px 12px;
          border: 1px solid #e8ebe5;
          background: #f5f6f1;
          border-radius: 7px;
          font-size: 10px;
          color: #244b3b;
          outline: none;
        }

        .enrollment-search {
          flex: 1;
          min-width: 180px;
        }

        .enrollment-table-wrapper {
          overflow-x: auto;
        }

        .enrollment-table {
          width: 100%;
          min-width: 650px;
          border-collapse: collapse;
        }

        .enrollment-table th {
          text-align: left;
          background: #f5f6f1;
          padding: 13px 10px;
          color: #829087;
          font-size: 9px;
          font-weight: 500;
        }

        .enrollment-table td {
          padding: 14px 10px;
          border-bottom: 1px solid #edf0eb;
          font-size: 10px;
        }

        .enrollment-empty {
          text-align: center;
          padding: 35px 15px !important;
          color: #89948c;
          line-height: 1.7;
        }

        .enrollment-notice {
          display: flex;
          gap: 12px;
          align-items: flex-start;
          padding: 15px;
          background: #fff5e5;
          border: 1px solid #f0e1c5;
          color: #85632e;
          border-radius: 9px;
          margin-bottom: 17px;
          font-size: 10px;
          line-height: 1.7;
        }

        .enrollment-notice strong {
          display: block;
          margin-bottom: 3px;
          font-size: 11px;
        }

        @media (max-width: 650px) {
          .enrollment-summary {
            grid-template-columns: 1fr;
          }

          .enrollment-records {
            padding: 14px;
          }
        }
      `}</style>

      {/* HEADING */}
      <div className="enrollment-heading">
        <h1>Student enrollments</h1>

        <p>
          View students enrolled in your meal plans.
        </p>
      </div>

      {/* BACKEND NOTICE */}
      <div className="enrollment-notice">

        <span>ⓘ</span>

        <div>
          <strong>Enrollment data connection pending</strong>

          Your current backend does not provide a
          provider-side student enrollment listing API.
          Student records will appear here after that
          API is implemented.
        </div>

      </div>

      {/* SUMMARY CARDS */}
      <div className="enrollment-summary">

        <div className="enrollment-card">
          <div className="enrollment-card-label">
            Total enrolled students
          </div>

          <div className="enrollment-card-value">—</div>
        </div>

        <div className="enrollment-card">
          <div className="enrollment-card-label">
            Active enrollments
          </div>

          <div className="enrollment-card-value">—</div>
        </div>

        <div className="enrollment-card">
          <div className="enrollment-card-label">
            Completed enrollments
          </div>

          <div className="enrollment-card-value">—</div>
        </div>

      </div>

      {/* STUDENT RECORDS */}
      <div className="enrollment-records">

        <div className="enrollment-records-heading">

          <h2>Enrolled students</h2>

        </div>

        <div className="enrollment-filters">

          <input
            className="enrollment-input enrollment-search"
            type="text"
            placeholder="Search student name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="enrollment-select"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="All">All enrollments</option>
            <option value="Active">Active</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>

        </div>

        <div className="enrollment-table-wrapper">

          <table className="enrollment-table">

            <thead>
              <tr>
                <th>STUDENT</th>
                <th>MEAL PLAN</th>
                <th>START DATE</th>
                <th>END DATE</th>
                <th>STATUS</th>
              </tr>
            </thead>

            <tbody>

              <tr>
                <td colSpan="5" className="enrollment-empty">

                  <div style={{ fontSize: '24px', marginBottom: '10px' }}>
                    ♙
                  </div>

                  <strong>No enrollment records available</strong>

                  <br />

                  Student enrollment information will appear
                  once the provider enrollment API is available.

                </td>
              </tr>

            </tbody>

          </table>

        </div>

      </div>

    </div>
  )
}

export default StudentEnrollments