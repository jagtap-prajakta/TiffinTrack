import { useNavigate } from 'react-router-dom'

function ProviderDashboard() {
  const navigate = useNavigate()

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

  const dashboardCards = [
    {
      title: 'Meals to prepare',
      value: '—',
      subtitle: 'Lunch and dinner',
      highlight: true
    },
    {
      title: 'Enrolled students',
      value: '—',
      subtitle: 'Active subscriptions'
    },
    {
      title: 'Approved skips today',
      value: '—',
      subtitle: 'Lunch and dinner'
    },
    {
      title: 'Pending collections',
      value: '—',
      subtitle: 'Outstanding student bills'
    }
  ]

  return (
    <div className="provider-dashboard">

      <style>{`
        .provider-dashboard {
          width: 100%;
          color: #244b3b;
        }

        .dashboard-heading {
          margin-bottom: 23px;
        }

        .dashboard-heading h1 {
          font-size: 23px;
          font-weight: 600;
          margin: 0 0 7px;
          color: #244b3b;
        }

        .dashboard-heading p {
          color: #89948c;
          font-size: 12px;
          margin: 0;
        }

        .dashboard-summary {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px;
          margin-bottom: 18px;
        }

        .dashboard-stat {
          background: white;
          border-radius: 12px;
          padding: 17px 16px;
          min-height: 88px;
        }

        .dashboard-stat.highlight {
          background: #18513e;
          color: white;
        }

        .dashboard-stat-title {
          font-size: 11px;
          color: #89958d;
          margin-bottom: 9px;
        }

        .dashboard-stat.highlight .dashboard-stat-title {
          color: #d6e5dc;
        }

        .dashboard-stat-value {
          font-size: 23px;
          font-weight: 600;
          margin-bottom: 6px;
        }

        .dashboard-stat-subtitle {
          font-size: 9px;
          color: #89958d;
        }

        .dashboard-stat.highlight .dashboard-stat-subtitle {
          color: #d6e5dc;
        }

        .dashboard-middle {
          display: grid;
          grid-template-columns: 1.65fr 1fr;
          gap: 16px;
          margin-bottom: 17px;
        }

        .dashboard-panel {
          background: #ffffff;
          border-radius: 12px;
          padding: 19px;
        }

        .dashboard-panel-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin-bottom: 17px;
        }

        .dashboard-panel-heading h2 {
          font-size: 15px;
          font-weight: 600;
          margin: 0;
          color: #244b3b;
        }

        .dashboard-date {
          color: #89948c;
          font-size: 9px;
        }

        .kitchen-meal {
          display: flex;
          align-items: center;
          gap: 13px;
          background: #f5f7f2;
          padding: 12px;
          border-radius: 9px;
          margin-bottom: 9px;
        }

        .kitchen-count {
          font-size: 23px;
          font-weight: 600;
          min-width: 35px;
          color: #18513e;
        }

        .kitchen-details {
          flex: 1;
          min-width: 0;
        }

        .kitchen-details h3 {
          margin: 0 0 5px;
          font-size: 11px;
          font-weight: 600;
        }

        .kitchen-details p {
          margin: 0;
          font-size: 9px;
          color: #89948c;
        }

        .kitchen-status {
          text-align: right;
        }

        .kitchen-status span {
          display: inline-block;
          padding: 6px 13px;
          border-radius: 6px;
          background: #e9f2e9;
          color: #285b42;
          font-size: 9px;
        }

        .kitchen-status small {
          display: block;
          margin-top: 6px;
          font-size: 8px;
          color: #89948c;
        }

        .quick-panel {
          background: #eaf2e9;
          border-radius: 12px;
          padding: 19px;
          display: flex;
          flex-direction: column;
        }

        .quick-panel h2 {
          font-size: 14px;
          margin: 0 0 20px;
          color: #244b3b;
        }

        .quick-panel p {
          font-size: 10px;
          line-height: 1.7;
          color: #829087;
          margin-bottom: 18px;
        }

        .quick-primary {
          border: none;
          border-radius: 7px;
          background: #18513e;
          color: white;
          padding: 11px;
          font-size: 10px;
          font-weight: 600;
          cursor: pointer;
          margin-bottom: 10px;
        }

        .quick-secondary {
          border: none;
          background: transparent;
          color: #18513e;
          padding: 9px;
          font-size: 10px;
          font-weight: 600;
          cursor: pointer;
        }

        .dashboard-bottom {
          display: grid;
          grid-template-columns: 1.65fr 1fr;
          gap: 16px;
        }

        .weekly-chart {
          display: flex;
          justify-content: space-around;
          align-items: flex-end;
          min-height: 135px;
          padding: 12px 5px 0;
          border-bottom: 1px solid #edf0eb;
        }

        .chart-day {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-end;
          gap: 9px;
          height: 125px;
          flex: 1;
        }

        .chart-bar {
          width: 26px;
          height: 65px;
          background: #c9ddca;
          border-radius: 5px;
        }

        .chart-bar.empty {
          height: 2px;
          background: #e5c99e;
        }

        .chart-day span {
          color: #89948c;
          font-size: 9px;
        }

        .chart-note {
          text-align: center;
          font-size: 9px;
          color: #89948c;
          margin-top: 12px;
        }

        .reminder-date {
          color: #c26d42;
          font-size: 9px;
          font-weight: 600;
          margin-bottom: 9px;
        }

        .reminder-title {
          color: #244b3b;
          font-size: 12px;
          font-weight: 600;
          margin-bottom: 9px;
        }

        .reminder-description {
          font-size: 10px;
          line-height: 1.6;
          color: #89948c;
        }

        .reminder-divider {
          border: 0;
          border-top: 1px solid #edf0eb;
          margin: 17px 0;
        }

        .cutoff-row {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          font-size: 9px;
        }

        .cutoff-row span {
          color: #89948c;
        }

        .cutoff-row strong {
          color: #18513e;
        }

        @media (max-width: 950px) {
          .dashboard-summary {
            grid-template-columns: repeat(2, 1fr);
          }

          .dashboard-middle,
          .dashboard-bottom {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 480px) {
          .dashboard-summary {
            grid-template-columns: 1fr;
          }

          .dashboard-panel {
            padding: 14px;
          }

          .kitchen-meal {
            flex-wrap: wrap;
          }
        }
      `}</style>

      {/* PAGE HEADING */}
      <div className="dashboard-heading">
        <h1>Your kitchen, at a glance</h1>
        <p>
          Everything you need for a well-planned meal service.
        </p>
      </div>

      {/* SUMMARY CARDS */}
      <div className="dashboard-summary">

        {dashboardCards.map((card, index) => (
          <div
            key={index}
            className={`dashboard-stat ${card.highlight ? 'highlight' : ''}`}
          >
            <div className="dashboard-stat-title">
              {card.title}
            </div>

            <div className="dashboard-stat-value">
              {card.value}
            </div>

            <div className="dashboard-stat-subtitle">
              {card.subtitle}
            </div>
          </div>
        ))}

      </div>

      {/* TODAY'S KITCHEN PLAN AND QUICK ACTIONS */}
      <div className="dashboard-middle">

        <div className="dashboard-panel">

          <div className="dashboard-panel-heading">
            <h2>Today's kitchen plan</h2>

            <span className="dashboard-date">
              {new Date().toLocaleDateString('en-IN', {
                weekday: 'short',
                day: '2-digit',
                month: 'short'
              }).toUpperCase()}
            </span>
          </div>

          <div className="kitchen-meal">

            <div className="kitchen-count">—</div>

            <div className="kitchen-details">
              <h3>Lunch</h3>
              <p>Today's lunch menu</p>
            </div>

            <div className="kitchen-status">
              <span>Not updated</span>
              <small>Meal timing</small>
            </div>

          </div>

          <div className="kitchen-meal">

            <div className="kitchen-count">—</div>

            <div className="kitchen-details">
              <h3>Dinner</h3>
              <p>Today's dinner menu</p>
            </div>

            <div className="kitchen-status">
              <span>Not updated</span>
              <small>Meal timing</small>
            </div>

          </div>

        </div>

        <div className="quick-panel">

          <h2>A smoother service starts here.</h2>

          <p>
            Update your menu and review skips
            before you start preparing.
          </p>

          <button
            className="quick-primary"
            onClick={() => navigate('/provider-meal-management')}
          >
            Manage today's meals&nbsp; →
          </button>

          <button
            className="quick-secondary"
            onClick={() => navigate('/provider-billing')}
          >
            Review student bills
          </button>

        </div>

      </div>

      {/* WEEKLY PREPARATION AND REMINDERS */}
      <div className="dashboard-bottom">

        <div className="dashboard-panel">

          <div className="dashboard-panel-heading">
            <h2>Preparation this week</h2>

            <span className="dashboard-date">
              WEEKLY OVERVIEW
            </span>
          </div>

          <div className="weekly-chart">

            {days.map((day, index) => (
              <div className="chart-day" key={day}>

                <div
                  className={`chart-bar ${index === 6 ? 'empty' : ''}`}
                />

                <span>{day}</span>

              </div>
            ))}

          </div>

          <div className="chart-note">
            Preparation data will appear when meal records are available.
          </div>

        </div>

        <div className="dashboard-panel">

          <div className="dashboard-panel-heading">
            <h2>Keep in mind</h2>
          </div>

          <div className="reminder-date">
            KITCHEN REMINDERS
          </div>

          <div className="reminder-title">
            Plan your upcoming meals
          </div>

          <div className="reminder-description">
            Check your menu and approved student
            meal skips before preparation begins.
          </div>

          <hr className="reminder-divider" />

          <div className="cutoff-row">
            <span>Next cutoff</span>
            <strong>Check meal schedule</strong>
          </div>

        </div>

      </div>

    </div>
  )
}

export default ProviderDashboard