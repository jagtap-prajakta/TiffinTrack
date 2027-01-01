import React, { useEffect, useState } from "react";
import api from "../../services/api";

function MealCounts() {
    const [mealCounts, setMealCounts] = useState([]);
    const [selectedDate, setSelectedDate] = useState(
        new Date().toISOString().split("T")[0]
    );
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchMealCounts();
    }, [selectedDate]);

    const fetchMealCounts = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get(
                `/meals/provider/counts/?date=${selectedDate}`
            );

            const data = response.data;

            setMealCounts(
                Array.isArray(data) ? data : data.results || []
            );
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to load meal counts."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            <h2>Meal Counts</h2>
            <p>View the number of meals scheduled for a selected date.</p>

            <div style={styles.filter}>
                <label>Select Date: </label>

                <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    style={styles.input}
                />
            </div>

            {loading && <p>Loading meal counts...</p>}

            {error && <p style={styles.error}>{error}</p>}

            {!loading && !error && (
                <div style={styles.tableContainer}>
                    <table style={styles.table}>
                        <thead>
                            <tr>
                                <th style={styles.th}>Meal Type</th>
                                <th style={styles.th}>Meal Count</th>
                            </tr>
                        </thead>

                        <tbody>
                            {mealCounts.length > 0 ? (
                                mealCounts.map((meal, index) => (
                                    <tr key={meal.id || index}>
                                        <td style={styles.td}>
                                            {meal.meal_type}
                                        </td>

                                        <td style={styles.td}>
                                            {meal.meal_count}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="2" style={styles.td}>
                                        No meal counts available for this date.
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
    filter: {
        margin: "20px 0"
    },
    input: {
        padding: "8px",
        marginLeft: "10px"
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
    error: {
        color: "red"
    }
};

export default MealCounts;