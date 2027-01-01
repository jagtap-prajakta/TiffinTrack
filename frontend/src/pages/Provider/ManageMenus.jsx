import React, { useEffect, useState } from "react";
import api from "../../services/api";

const ManageMenus = () => {
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const initialForm = {
    meal_date: "",
    meal_type: "Lunch",
    meal_name: "",
    description: "",
  };

  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    fetchMenus();
  }, []);

  const fetchMenus = async () => {
    try {
      setLoading(true);

      const response = await api.get("/meals/menus/");

      setMenus(
        Array.isArray(response.data)
          ? response.data
          : response.data.results || []
      );

      setError("");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to load meal menus."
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

    const menuData = {
      meal_date: form.meal_date,
      meal_type: form.meal_type,
      meal_name: form.meal_name,
      description: form.description,
    };

    try {
      if (editingId) {
        await api.patch(
          `/meals/menus/${editingId}/`,
          menuData
        );
      } else {
        await api.post("/meals/menus/", menuData);
      }

      setForm(initialForm);
      setEditingId(null);
      setShowForm(false);

      await fetchMenus();

    } catch (err) {
      setError(
        JSON.stringify(
          err.response?.data ||
          "Unable to save meal menu."
        )
      );
    }
  };

  const editMenu = (menu) => {
    setForm({
      meal_date: menu.meal_date || "",
      meal_type: menu.meal_type || "Lunch",
      meal_name: menu.meal_name || "",
      description: menu.description || "",
    });

    setEditingId(menu.id);
    setShowForm(true);
  };

  const deleteMenu = async (id) => {
    if (!window.confirm("Delete this menu?")) return;

    try {
      await api.delete(`/meals/menus/${id}/`);
      await fetchMenus();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to delete menu."
      );
    }
  };

  return (
    <div className="manage-menus-page">

      <style>{`
        .manage-menus-page {
          min-height: 100vh;
          padding: 30px;
          background: #f5f7fb;
          font-family: Arial, sans-serif;
          color: #243047;
        }

        .menu-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 15px;
          margin-bottom: 25px;
        }

        .menu-header h1 {
          margin: 0;
          font-size: 28px;
        }

        .menu-header p {
          color: #7b8495;
        }

        .menu-btn {
          background: #159765;
          color: white;
          padding: 12px 20px;
          border: none;
          border-radius: 8px;
          cursor: pointer;
        }

        .menu-form-container,
        .menu-table-container {
          background: white;
          padding: 25px;
          border-radius: 14px;
          margin-bottom: 25px;
          overflow-x: auto;
        }

        .menu-form {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 18px;
        }

        .menu-form label {
          display: block;
          margin-bottom: 8px;
          font-weight: 600;
        }

        .menu-form input,
        .menu-form select,
        .menu-form textarea {
          width: 100%;
          padding: 12px;
          border: 1px solid #dce1e9;
          border-radius: 7px;
          box-sizing: border-box;
        }

        .menu-form textarea {
          resize: vertical;
        }

        .menu-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        .menu-table th,
        .menu-table td {
          padding: 15px;
          border-bottom: 1px solid #edf0f5;
        }

        .menu-table th {
          color: #7b8495;
        }

        .edit-menu {
          background: #eaf1ff;
          color: #3267b2;
        }

        .delete-menu {
          background: #fff0f0;
          color: #d64545;
        }

        .menu-action {
          border: none;
          padding: 8px 12px;
          border-radius: 6px;
          cursor: pointer;
          margin-right: 5px;
        }

        .menu-error {
          color: #d64545;
          margin-bottom: 15px;
        }

        @media(max-width: 650px) {
          .menu-form {
            grid-template-columns: 1fr;
          }

          .manage-menus-page {
            padding: 15px;
          }
        }
      `}</style>

      <div className="menu-header">
        <div>
          <h1>Manage Menus 🍽️</h1>
          <p>Create and manage your daily and weekly meal menus.</p>
        </div>

        <button
          className="menu-btn"
          onClick={() => {
            setForm(initialForm);
            setEditingId(null);
            setShowForm(!showForm);
          }}
        >
          + Add Menu
        </button>
      </div>

      {error && <p className="menu-error">{error}</p>}

      {showForm && (
        <div className="menu-form-container">

          <h3>{editingId ? "Update Menu" : "Add New Menu"}</h3>

          <form className="menu-form" onSubmit={handleSubmit}>

            <div>
              <label>Meal Date</label>
              <input
                type="date"
                name="meal_date"
                value={form.meal_date}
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
              </select>
            </div>

            <div>
              <label>Meal Name</label>
              <input
                type="text"
                name="meal_name"
                placeholder="Example: Veg Thali"
                value={form.meal_name}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label>Description</label>
              <textarea
                name="description"
                placeholder="Enter meal details"
                value={form.description}
                onChange={handleChange}
                rows="3"
              />
            </div>

            <div>
              <button className="menu-btn" type="submit">
                {editingId ? "Update Menu" : "Save Menu"}
              </button>
            </div>

          </form>
        </div>
      )}

      <div className="menu-table-container">

        <h3>Meal Menu Records</h3>

        {loading ? (
          <p>Loading menus...</p>
        ) : menus.length === 0 ? (
          <p>No menus available. Add your first meal menu.</p>
        ) : (

          <table className="menu-table">

            <thead>
              <tr>
                <th>Date</th>
                <th>Meal Type</th>
                <th>Meal Name</th>
                <th>Description</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {menus.map((menu) => (
                <tr key={menu.id}>
                  <td>{menu.meal_date}</td>
                  <td>{menu.meal_type}</td>
                  <td>{menu.meal_name}</td>
                  <td>{menu.description || "-"}</td>

                  <td>
                    <button
                      className="menu-action edit-menu"
                      onClick={() => editMenu(menu)}
                    >
                      Edit
                    </button>

                    <button
                      className="menu-action delete-menu"
                      onClick={() => deleteMenu(menu.id)}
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

export default ManageMenus;