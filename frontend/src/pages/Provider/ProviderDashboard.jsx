import React, { useEffect, useState } from "react";
import api from "../../services/api";

const ProviderDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const response = await api.get("/providers/dashboard/");
      setDashboard(response.data);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to load dashboard information."
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="provider-dashboard">Loading dashboard...</div>;
  }

  if (error) {
    return (
      <div className="provider-dashboard">
        <p>{error}</p>
        <button onClick={fetchDashboard}>Retry</button>
      </div>
    );
  }

  const stats = [
    {
      title: "Active Students",
      value: dashboard?.active_students ?? 0,
      icon: "👨‍🎓",
    },
    {
      title: "Today's Meals",
      value: dashboard?.today_meals ?? 0,
      icon: "🍱",
    },
    {
      title: "Active Meal Plans",
      value: dashboard?.active_meal_plans ?? 0,
      icon: "📋",
    },
    {
      title: "Pending Payments",
      value: `₹${dashboard?.pending_payments ?? 0}`,
      icon: "💰",
    },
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
          margin-bottom: 30px;
        }

        .provider-header h1 {
          margin: 0;
          font-size: 28px;
        }

        .provider-header p {
          color: #7b8495;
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
        }

        .provider-section {
          background: white;
          padding: 22px;
          border-radius: 14px;
          margin-bottom: 22px;
          overflow-x: auto;
        }

        .provider-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        .provider-table th,
        .provider-table td {
          padding: 14px;
          border-bottom: 1px solid #edf0f5;
        }

        .provider-table th {
          color: #7b8495;
        }

        .provider-status {
          color: #159765;
          background: #e7f8f0;
          padding: 6px 12px;
          border-radius: 20px;
        }

        @media(max-width: 900px) {
          .provider-stats {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media(max-width: 500px) {
          .provider-stats {
            grid-template-columns: 1fr;
          }

          .provider-dashboard {
            padding: 15px;
          }
        }
      `}</style>

      <div className="provider-header">
        <h1>Provider Dashboard 👋</h1>
        <p>Welcome back! Here's your business overview.</p>
      </div>

      <div className="provider-stats">
        {stats.map((item, index) => (
          <div className="provider-card" key={index}>
            <div className="icon">{item.icon}</div>
            <h2>{item.value}</h2>
            <p>{item.title}</p>
          </div>
        ))}
      </div>

      <div className="provider-section">
        <h3>📊 Business Overview</h3>

        <table className="provider-table">
          <thead>
            <tr>
              <th>Metric</th>
              <th>Value</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td>Total Students</td>
              <td>{dashboard?.total_students ?? 0}</td>
            </tr>

            <tr>
              <td>Active Enrollments</td>
              <td>{dashboard?.active_enrollments ?? 0}</td>
            </tr>

            <tr>
              <td>Total Meal Plans</td>
              <td>{dashboard?.total_meal_plans ?? 0}</td>
            </tr>

            <tr>
              <td>Pending Payments</td>
              <td>₹{dashboard?.pending_payments ?? 0}</td>
            </tr>
          </tbody>
        </table>
      </div>

    </div>
  );
};

export default ProviderDashboard;