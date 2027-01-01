import React, { useEffect, useState } from "react";
import api from "../../services/api";

function MealSkips() {
    const [mealSkips, setMealSkips] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchMealSkips();
    }, []);

    const fetchMealSkips = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/meals/provider/skips/");

            const data = response.data;

            setMealSkips(
                Array.isArray(data) ? data : data.results || []
            );
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to load meal skip records."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            <h2>Meal Skip Records</h2>
            <p>View students who have requested to skip their meals.</p>

            {loading && <p>Loading meal skip records...</p>}

            {error && <p style={styles.error}>{error}</p>}

            {!loading && !error && (
                <div style={styles.tableContainer}>
                    <table style={styles.table}>
                        <thead>
                            <tr>
                                <th style={styles.th}>Student Name</th>
                                <th style={styles.th}>Meal Type</th>
                                <th style={styles.th}>Skip Date</th>
                                <th style={styles.th}>Reason</th>
                                <th style={styles.th}>Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {mealSkips.length > 0 ? (
                                mealSkips.map((skip, index) => (
                                    <tr key={skip.id || index}>
                                        <td style={styles.td}>
                                            {skip.student_name}
                                        </td>

                                        <td style={styles.td}>
                                            {skip.meal_type}
                                        </td>

                                        <td style={styles.td}>
                                            {skip.skip_date}
                                        </td>

                                        <td style={styles.td}>
                                            {skip.reason || "Not provided"}
                                        </td>

                                        <td style={styles.td}>
                                            <span style={styles.status}>
                                                {skip.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" style={styles.td}>
                                        No meal skip records found.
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
    tableContainer: {
        overflowX: "auto",
        marginTop: "20px"
    },
    table: {
        width: "100%",
        borderCollapse: "collapse"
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
    status: {
        padding: "5px 10px",
        borderRadius: "5px",
        backgroundColor: "#e0f2fe"
    },
    error: {
        color: "red"
    }
};

export default MealSkips;