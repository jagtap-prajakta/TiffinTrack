import React, { useEffect, useState } from "react";
import api from "../../services/api";

const StudentEnrollments = () => {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => {
    fetchEnrollments();
  }, []);

  const fetchEnrollments = async () => {
    try {
      setLoading(true);

      const response = await api.get("/enrollments/provider/");

      setEnrollments(
        Array.isArray(response.data)
          ? response.data
          : response.data.results || []
      );

      setError("");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to load student enrollments."
      );
    } finally {
      setLoading(false);
    }
  };

  const filteredEnrollments = enrollments.filter((item) => {
    const studentName = item.student_name || "";
    const email = item.student_email || "";
    const planName = item.meal_plan_name || "";

    const matchesSearch =
      studentName.toLowerCase().includes(search.toLowerCase()) ||
      email.toLowerCase().includes(search.toLowerCase()) ||
      planName.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" ||
      item.status?.toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  const cancelEnrollment = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this enrollment?")) {
      return;
    }

    try {
      await api.patch(`/enrollments/${id}/`, {
        status: "Cancelled",
      });

      await fetchEnrollments();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to update enrollment."
      );
    }
  };

  return (
    <div className="provider-enrollments">

      <style>{`
        .provider-enrollments {
          min-height: 100vh;
          padding: 30px;
          background: #f5f7fb;
          font-family: Arial, sans-serif;
          color: #243047;
        }

        .enrollment-header {
          margin-bottom: 25px;
        }

        .enrollment-header h1 {
          margin: 0;
          font-size: 28px;
        }

        .enrollment-header p {
          color: #7b8495;
        }

        .enrollment-card {
          background: white;
          padding: 25px;
          border-radius: 14px;
          overflow-x: auto;
        }

        .enrollment-filters {
          display: flex;
          gap: 15px;
          flex-wrap: wrap;
          margin-bottom: 25px;
        }

        .enrollment-filters input,
        .enrollment-filters select {
          padding: 12px;
          border: 1px solid #dce1e9;
          border-radius: 8px;
          min-width: 200px;
        }

        .enrollment-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        .enrollment-table th,
        .enrollment-table td {
          padding: 15px;
          border-bottom: 1px solid #edf0f5;
        }

        .enrollment-table th {
          color: #7b8495;
        }

        .enrollment-status {
          background: #e7f8f0;
          color: #159765;
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 12px;
        }

        .cancel-enrollment {
          border: none;
          background: #fff0f0;
          color: #d64545;
          padding: 8px 12px;
          border-radius: 6px;
          cursor: pointer;
        }

        .enrollment-error {
          color: #d64545;
          margin-bottom: 15px;
        }

        @media(max-width: 600px) {
          .provider-enrollments {
            padding: 15px;
          }
        }
      `}</style>

      <div className="enrollment-header">
        <h1>Student Enrollments 👥</h1>
        <p>View and manage students enrolled in your meal plans.</p>
      </div>

      {error && (
        <p className="enrollment-error">{error}</p>
      )}

      <div className="enrollment-card">

        <div className="enrollment-filters">

          <input
            type="text"
            placeholder="Search student or meal plan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Pending">Pending</option>
            <option value="Cancelled">Cancelled</option>
          </select>

        </div>

        {loading ? (
          <p>Loading enrollments...</p>
        ) : filteredEnrollments.length === 0 ? (
          <p>No student enrollments found.</p>
        ) : (

          <table className="enrollment-table">

            <thead>
              <tr>
                <th>Student</th>
                <th>Email</th>
                <th>Meal Plan</th>
                <th>Start Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {filteredEnrollments.map((item) => (
                <tr key={item.id}>

                  <td>{item.student_name}</td>

                  <td>{item.student_email}</td>

                  <td>{item.meal_plan_name}</td>

                  <td>{item.start_date || "-"}</td>

                  <td>
                    <span className="enrollment-status">
                      {item.status}
                    </span>
                  </td>

                  <td>
                    {item.status?.toLowerCase() === "active" && (
                      <button
                        className="cancel-enrollment"
                        onClick={() => cancelEnrollment(item.id)}
                      >
                        Cancel
                      </button>
                    )}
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

export default StudentEnrollments;