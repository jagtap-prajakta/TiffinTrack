import React from "react";

const ProviderDashboard = () => {
  const stats = [
    { title: "Active Students", value: "85", icon: "👨‍🎓" },
    { title: "Today's Meals", value: "72", icon: "🍱" },
    { title: "Active Meal Plans", value: "4", icon: "📋" },
    { title: "Pending Payments", value: "₹8,500", icon: "💰" },
  ];

  const meals = [
    { name: "Monday", lunch: "Veg Thali", dinner: "Chapati & Dal" },
    { name: "Tuesday", lunch: "Paneer Rice", dinner: "Veg Pulao" },
    { name: "Wednesday", lunch: "Dal Khichdi", dinner: "Roti & Sabji" },
    { name: "Thursday", lunch: "Veg Biryani", dinner: "Dal Tadka" },
    { name: "Friday", lunch: "Masala Rice", dinner: "Paneer Roti" },
  ];

  const recentOrders = [
    { name: "Rahul Sharma", plan: "Monthly Plan", status: "Active" },
    { name: "Priya Patil", plan: "Lunch Plan", status: "Active" },
    { name: "Amit Kulkarni", plan: "Dinner Plan", status: "Pending" },
  ];

  return (
    <div className="provider-dashboard">

      <style>{`
        .provider-dashboard {
          padding: 30px;
          background: #f5f7fb;
          min-height: 100vh;
          font-family: Arial, sans-serif;
          color: #243047;
        }

        .provider-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
          flex-wrap: wrap;
          gap: 15px;
        }

        .provider-header h1 {
          margin: 0;
          font-size: 28px;
        }

        .provider-header p {
          color: #7b8495;
          margin-top: 8px;
        }

        .provider-date {
          background: white;
          padding: 12px 18px;
          border-radius: 10px;
          border: 1px solid #e5e9f0;
        }

        .provider-stats {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
          margin-bottom: 30px;
        }

        .provider-card {
          background: white;
          padding: 22px;
          border-radius: 14px;
          border: 1px solid #edf0f5;
          box-shadow: 0 3px 12px rgba(0,0,0,0.03);
        }

        .provider-card .icon {
          font-size: 27px;
          margin-bottom: 15px;
        }

        .provider-card h2 {
          margin: 0;
          font-size: 27px;
        }

        .provider-card p {
          color: #7b8495;
          margin-bottom: 0;
        }

        .provider-content {
          display: grid;
          grid-template-columns: 1.4fr 1fr;
          gap: 22px;
        }

        .provider-section {
          background: white;
          padding: 22px;
          border-radius: 14px;
          border: 1px solid #edf0f5;
          margin-bottom: 22px;
          overflow-x: auto;
        }

        .provider-section h3 {
          margin-top: 0;
          margin-bottom: 20px;
        }

        .provider-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        .provider-table th,
        .provider-table td {
          padding: 14px 10px;
          border-bottom: 1px solid #edf0f5;
          font-size: 14px;
        }

        .provider-table th {
          color: #7b8495;
          font-weight: 600;
        }

        .status-active {
          color: #159765;
          background: #e7f8f0;
          padding: 6px 12px;
          border-radius: 20px;
        }

        .status-pending {
          color: #bd8421;
          background: #fff5df;
          padding: 6px 12px;
          border-radius: 20px;
        }

        .provider-quick-actions {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .provider-action {
          padding: 17px 10px;
          background: #f5f7fb;
          border: 1px solid #edf0f5;
          border-radius: 10px;
          cursor: pointer;
          text-align: center;
          font-size: 14px;
        }

        .provider-action:hover {
          background: #e8f6f1;
          border-color: #159765;
        }

        @media (max-width: 900px) {
          .provider-stats {
            grid-template-columns: repeat(2, 1fr);
          }

          .provider-content {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 500px) {
          .provider-stats {
            grid-template-columns: 1fr;
          }

          .provider-dashboard {
            padding: 15px;
          }
        }
      `}</style>

      {/* Header */}
      <div className="provider-header">
        <div>
          <h1>Provider Dashboard 👋</h1>
          <p>Welcome back! Here's your tiffin business overview.</p>
        </div>

        <div className="provider-date">
          📅 Provider Overview
        </div>
      </div>

      {/* Statistics */}
      <div className="provider-stats">
        {stats.map((item, index) => (
          <div className="provider-card" key={index}>
            <div className="icon">{item.icon}</div>
            <h2>{item.value}</h2>
            <p>{item.title}</p>
          </div>
        ))}
      </div>

      <div className="provider-content">

        {/* Weekly Menu */}
        <div>
          <div className="provider-section">
            <h3>🍽️ Weekly Meal Menu</h3>

            <table className="provider-table">
              <thead>
                <tr>
                  <th>Day</th>
                  <th>Lunch</th>
                  <th>Dinner</th>
                </tr>
              </thead>

              <tbody>
                {meals.map((meal, index) => (
                  <tr key={index}>
                    <td>{meal.name}</td>
                    <td>{meal.lunch}</td>
                    <td>{meal.dinner}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Recent Students */}
          <div className="provider-section">
            <h3>👥 Recent Students</h3>

            <table className="provider-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Plan</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {recentOrders.map((student, index) => (
                  <tr key={index}>
                    <td>{student.name}</td>
                    <td>{student.plan}</td>
                    <td>
                      <span className={
                        student.status === "Active"
                          ? "status-active"
                          : "status-pending"
                      }>
                        {student.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Side */}
        <div>

          <div className="provider-section">
            <h3>⚡ Quick Actions</h3>

            <div className="provider-quick-actions">
              <button className="provider-action">
                🍱 Manage Meals
              </button>

              <button className="provider-action">
                📋 Meal Plans
              </button>

              <button className="provider-action">
                📦 Delivery List
              </button>

              <button className="provider-action">
                💰 Manage Billing
              </button>

              <button className="provider-action">
                📅 Holidays
              </button>

              <button className="provider-action">
                👤 My Profile
              </button>
            </div>
          </div>

          <div className="provider-section">
            <h3>📢 Important Reminders</h3>

            <p>🔔 Update tomorrow's meal menu.</p>
            <p>📋 Check the daily delivery list.</p>
            <p>💰 Review pending student payments.</p>
            <p>📅 Update upcoming holidays.</p>
          </div>

        </div>
      </div>

    </div>
  );
};

export default ProviderDashboard;