import React, { useState } from "react";

const ManageMealPlans = () => {
  const [plans, setPlans] = useState([
    {
      id: 1,
      name: "Monthly Lunch Plan",
      type: "Lunch",
      price: 2500,
      duration: "Monthly",
      status: "Active",
    },
    {
      id: 2,
      name: "Monthly Dinner Plan",
      type: "Dinner",
      price: 2200,
      duration: "Monthly",
      status: "Active",
    },
    {
      id: 3,
      name: "Full Day Meal Plan",
      type: "Both",
      price: 4500,
      duration: "Monthly",
      status: "Active",
    },
  ]);

  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    name: "",
    type: "Lunch",
    price: "",
    duration: "Monthly",
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const addPlan = (e) => {
    e.preventDefault();

    const newPlan = {
      id: Date.now(),
      ...form,
      price: Number(form.price),
      status: "Active",
    };

    setPlans([...plans, newPlan]);
    setForm({
      name: "",
      type: "Lunch",
      price: "",
      duration: "Monthly",
    });
    setShowForm(false);
  };

  const deletePlan = (id) => {
    if (window.confirm("Are you sure you want to delete this plan?")) {
      setPlans(plans.filter((plan) => plan.id !== id));
    }
  };

  return (
    <div className="meal-plans-page">
      <style>{`
        .meal-plans-page {
          min-height: 100vh;
          padding: 30px;
          background: #f5f7fb;
          font-family: Arial, sans-serif;
          color: #243047;
        }

        .meal-plans-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 15px;
          margin-bottom: 25px;
        }

        .meal-plans-header h1 {
          margin: 0;
          font-size: 28px;
        }

        .meal-plans-header p {
          color: #7b8495;
        }

        .add-plan-btn {
          background: #159765;
          color: white;
          border: none;
          padding: 13px 20px;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
        }

        .add-plan-btn:hover {
          background: #107c52;
        }

        .plan-summary {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
          margin-bottom: 25px;
        }

        .summary-card {
          background: white;
          padding: 22px;
          border-radius: 12px;
          border: 1px solid #edf0f5;
        }

        .summary-card h2 {
          margin: 0;
          font-size: 26px;
        }

        .summary-card p {
          color: #7b8495;
        }

        .plans-table-container {
          background: white;
          padding: 25px;
          border-radius: 14px;
          overflow-x: auto;
          border: 1px solid #edf0f5;
        }

        .plans-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        .plans-table th,
        .plans-table td {
          padding: 16px 12px;
          border-bottom: 1px solid #edf0f5;
        }

        .plans-table th {
          color: #7b8495;
          font-size: 13px;
        }

        .plan-status {
          color: #159765;
          background: #e7f8f0;
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 12px;
        }

        .delete-plan-btn {
          border: none;
          background: #fff0f0;
          color: #d64545;
          padding: 8px 12px;
          border-radius: 6px;
          cursor: pointer;
        }

        .plan-form-container {
          background: white;
          padding: 25px;
          border-radius: 14px;
          margin-bottom: 25px;
          border: 1px solid #edf0f5;
        }

        .plan-form {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 18px;
        }

        .plan-form label {
          display: block;
          font-size: 14px;
          margin-bottom: 8px;
          font-weight: 600;
        }

        .plan-form input,
        .plan-form select {
          width: 100%;
          padding: 12px;
          border: 1px solid #dce1e9;
          border-radius: 7px;
          box-sizing: border-box;
        }

        .save-plan-btn {
          background: #159765;
          color: white;
          padding: 12px 20px;
          border: none;
          border-radius: 7px;
          cursor: pointer;
        }

        @media(max-width: 700px) {
          .plan-summary {
            grid-template-columns: 1fr;
          }

          .plan-form {
            grid-template-columns: 1fr;
          }

          .meal-plans-page {
            padding: 15px;
          }
        }
      `}</style>

      <div className="meal-plans-header">
        <div>
          <h1>Meal Plans 🍱</h1>
          <p>Create and manage your tiffin subscription plans.</p>
        </div>

        <button
          className="add-plan-btn"
          onClick={() => setShowForm(!showForm)}
        >
          + Create New Plan
        </button>
      </div>

      <div className="plan-summary">
        <div className="summary-card">
          <h2>{plans.length}</h2>
          <p>Total Meal Plans</p>
        </div>

        <div className="summary-card">
          <h2>{plans.filter(p => p.status === "Active").length}</h2>
          <p>Active Plans</p>
        </div>

        <div className="summary-card">
          <h2>₹{plans.reduce((total, p) => total + p.price, 0)}</h2>
          <p>Combined Plan Prices</p>
        </div>
      </div>

      {showForm && (
        <div className="plan-form-container">
          <h3>Create New Meal Plan</h3>

          <form className="plan-form" onSubmit={addPlan}>
            <div>
              <label>Plan Name</label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter plan name"
                required
              />
            </div>

            <div>
              <label>Meal Type</label>
              <select
                name="type"
                value={form.type}
                onChange={handleChange}
              >
                <option value="Lunch">Lunch</option>
                <option value="Dinner">Dinner</option>
                <option value="Both">Lunch & Dinner</option>
              </select>
            </div>

            <div>
              <label>Price (₹)</label>
              <input
                type="number"
                name="price"
                value={form.price}
                onChange={handleChange}
                min="1"
                required
              />
            </div>

            <div>
              <label>Duration</label>
              <select
                name="duration"
                value={form.duration}
                onChange={handleChange}
              >
                <option value="Weekly">Weekly</option>
                <option value="Monthly">Monthly</option>
              </select>
            </div>

            <div>
              <button className="save-plan-btn" type="submit">
                Save Meal Plan
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="plans-table-container">
        <h3>All Meal Plans</h3>

        <table className="plans-table">
          <thead>
            <tr>
              <th>Plan Name</th>
              <th>Meal Type</th>
              <th>Price</th>
              <th>Duration</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {plans.map(plan => (
              <tr key={plan.id}>
                <td>{plan.name}</td>
                <td>{plan.type}</td>
                <td>₹{plan.price}</td>
                <td>{plan.duration}</td>
                <td>
                  <span className="plan-status">
                    {plan.status}
                  </span>
                </td>
                <td>
                  <button
                    className="delete-plan-btn"
                    onClick={() => deletePlan(plan.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ManageMealPlans;