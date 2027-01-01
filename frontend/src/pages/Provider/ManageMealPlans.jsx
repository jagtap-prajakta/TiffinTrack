import React, { useEffect, useState } from "react";
import api from "../../services/api";

const ManageMealPlans = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const initialForm = {
    name: "",
    meal_type: "Lunch",
    price: "",
    duration: "Monthly",
  };

  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      setLoading(true);

      const response = await api.get("/meals/plans/");

      setPlans(
        Array.isArray(response.data)
          ? response.data
          : response.data.results || []
      );

      setError("");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to fetch meal plans."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const data = {
        name: form.name,
        meal_type: form.meal_type,
        price: Number(form.price),
        duration: form.duration,
      };

      if (editingId) {
        await api.patch(`/meals/plans/${editingId}/`, data);
      } else {
        await api.post("/meals/plans/", data);
      }

      setForm(initialForm);
      setEditingId(null);
      setShowForm(false);

      await fetchPlans();

    } catch (err) {
      setError(
        JSON.stringify(
          err.response?.data || "Unable to save meal plan."
        )
      );
    }
  };

  const editPlan = (plan) => {
    setForm({
      name: plan.name || "",
      meal_type: plan.meal_type || "Lunch",
      price: plan.price || "",
      duration: plan.duration || "Monthly",
    });

    setEditingId(plan.id);
    setShowForm(true);
  };

  const deletePlan = async (id) => {
    if (!window.confirm("Are you sure you want to delete this meal plan?")) {
      return;
    }

    try {
      await api.delete(`/meals/plans/${id}/`);
      await fetchPlans();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to delete meal plan."
      );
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

        .add-plan-btn,
        .save-plan-btn {
          background: #159765;
          color: white;
          border: none;
          padding: 12px 20px;
          border-radius: 8px;
          cursor: pointer;
        }

        .plans-table-container,
        .plan-form-container {
          background: white;
          padding: 25px;
          border-radius: 14px;
          margin-bottom: 25px;
          overflow-x: auto;
        }

        .plans-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        .plans-table th,
        .plans-table td {
          padding: 15px;
          border-bottom: 1px solid #edf0f5;
        }

        .plans-table th {
          color: #7b8495;
        }

        .plan-form {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 18px;
        }

        .plan-form label {
          display: block;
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

        .action-btn {
          border: none;
          padding: 8px 12px;
          border-radius: 6px;
          cursor: pointer;
          margin-right: 5px;
        }

        .edit-btn {
          background: #eaf1ff;
          color: #3267b2;
        }

        .delete-btn {
          background: #fff0f0;
          color: #d64545;
        }

        .error-message {
          color: #d64545;
          margin-bottom: 15px;
        }

        @media(max-width: 650px) {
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
          onClick={() => {
            setForm(initialForm);
            setEditingId(null);
            setShowForm(!showForm);
          }}
        >
          + Create New Plan
        </button>
      </div>

      {error && <p className="error-message">{error}</p>}

      {showForm && (
        <div className="plan-form-container">
          <h3>{editingId ? "Update Meal Plan" : "Create Meal Plan"}</h3>

          <form className="plan-form" onSubmit={handleSubmit}>

            <div>
              <label>Plan Name</label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label>Meal Type</label>
              <select
                name="meal_type"
                value={form.meal_type}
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
                min="1"
                value={form.price}
                onChange={handleChange}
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
                {editingId ? "Update Plan" : "Save Plan"}
              </button>
            </div>

          </form>
        </div>
      )}

      <div className="plans-table-container">
        <h3>All Meal Plans</h3>

        {loading ? (
          <p>Loading meal plans...</p>
        ) : plans.length === 0 ? (
          <p>No meal plans found. Create your first meal plan.</p>
        ) : (
          <table className="plans-table">
            <thead>
              <tr>
                <th>Plan Name</th>
                <th>Meal Type</th>
                <th>Price</th>
                <th>Duration</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {plans.map((plan) => (
                <tr key={plan.id}>
                  <td>{plan.name}</td>
                  <td>{plan.meal_type}</td>
                  <td>₹{plan.price}</td>
                  <td>{plan.duration}</td>

                  <td>
                    <button
                      className="action-btn edit-btn"
                      onClick={() => editPlan(plan)}
                    >
                      Edit
                    </button>

                    <button
                      className="action-btn delete-btn"
                      onClick={() => deletePlan(plan.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

    </div>
  );
};

export default ManageMealPlans;