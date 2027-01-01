import React, { useEffect, useState } from "react";
import api from "../../services/api";

function Holidays() {
    const [holidays, setHolidays] = useState([]);
    const [holidayDate, setHolidayDate] = useState("");
    const [description, setDescription] = useState("");
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    useEffect(() => {
        fetchHolidays();
    }, []);

    const fetchHolidays = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get(
                "/meals/provider/holidays/"
            );

            const data = response.data;

            setHolidays(
                Array.isArray(data) ? data : data.results || []
            );
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to load holidays."
            );
        } finally {
            setLoading(false);
        }
    };

    const addHoliday = async (e) => {
        e.preventDefault();

        if (!holidayDate) {
            setError("Please select a holiday date.");
            return;
        }

        try {
            setSaving(true);
            setError("");
            setMessage("");

            await api.post("/meals/provider/holidays/", {
                holiday_date: holidayDate,
                description: description
            });

            setMessage("Holiday added successfully.");
            setHolidayDate("");
            setDescription("");

            await fetchHolidays();
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to add holiday."
            );
        } finally {
            setSaving(false);
        }
    };

    const deleteHoliday = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this holiday?"
        );

        if (!confirmed) {
            return;
        }

        try {
            setError("");
            setMessage("");

            await api.delete(
                `/meals/provider/holidays/${id}/`
            );

            setMessage("Holiday deleted successfully.");
            await fetchHolidays();
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to delete holiday."
            );
        }
    };

    return (
        <div style={styles.container}>
            <h2>Manage Holidays</h2>
            <p>Add and manage holidays for your tiffin service.</p>

            <form onSubmit={addHoliday} style={styles.form}>
                <h3>Add Holiday</h3>

                <label>Holiday Date</label>
                <input
                    type="date"
                    value={holidayDate}
                    onChange={(e) => setHolidayDate(e.target.value)}
                    style={styles.input}
                    required
                />

                <label>Description</label>
                <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Enter holiday details"
                    style={styles.textarea}
                />

                <button
                    type="submit"
                    disabled={saving}
                    style={styles.button}
                >
                    {saving ? "Adding..." : "Add Holiday"}
                </button>
            </form>

            {message && <p style={styles.success}>{message}</p>}
            {error && <p style={styles.error}>{error}</p>}

            <h3>Holiday List</h3>

            {loading && <p>Loading holidays...</p>}

            {!loading && (
                <div style={styles.tableContainer}>
                    <table style={styles.table}>
                        <thead>
                            <tr>
                                <th style={styles.th}>Date</th>
                                <th style={styles.th}>Description</th>
                                <th style={styles.th}>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {holidays.length > 0 ? (
                                holidays.map((holiday) => (
                                    <tr key={holiday.id}>
                                        <td style={styles.td}>
                                            {holiday.holiday_date}
                                        </td>

                                        <td style={styles.td}>
                                            {holiday.description || "-"}
                                        </td>

                                        <td style={styles.td}>
                                            <button
                                                onClick={() =>
                                                    deleteHoliday(holiday.id)
                                                }
                                                style={styles.deleteButton}
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="3" style={styles.td}>
                                        No holidays added yet.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

const styles = {
    container: {
        padding: "25px",
        fontFamily: "Arial, sans-serif"
    },
    form: {
        display: "flex",
        flexDirection: "column",
        gap: "10px",
        maxWidth: "450px",
        padding: "20px",
        margin: "20px 0",
        border: "1px solid #ddd",
        borderRadius: "8px"
    },
    input: {
        padding: "10px"
    },
    textarea: {
        padding: "10px",
        minHeight: "70px"
    },
    button: {
        padding: "10px",
        backgroundColor: "#2563eb",
        color: "white",
        border: "none",
        borderRadius: "5px",
        cursor: "pointer"
    },
    tableContainer: {
        overflowX: "auto"
    },
    table: {
        width: "100%",
        borderCollapse: "collapse",
        marginTop: "15px"
    },
    th: {
        backgroundColor: "#f1f5f9",
        padding: "12px",
        border: "1px solid #ddd",
        textAlign: "left"
    },
    td: {
        padding: "12px",
        border: "1px solid #ddd"
    },
    deleteButton: {
        padding: "7px 12px",
        backgroundColor: "#dc2626",
        color: "white",
        border: "none",
        borderRadius: "4px",
        cursor: "pointer"
    },
    success: {
        color: "green"
    },
    error: {
        color: "red"
    }
};

export default Holidays;