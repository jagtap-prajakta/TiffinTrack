import React, { useEffect, useState } from "react";
import api from "../../services/api";

function DeliveryList() {
    const [deliveries, setDeliveries] = useState([]);
    const [selectedDate, setSelectedDate] = useState(
        new Date().toISOString().split("T")[0]
    );
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchDeliveries();
    }, [selectedDate]);

    const fetchDeliveries = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get(
                `/meals/provider/delivery-list/?date=${selectedDate}`
            );

            const data = response.data;

            setDeliveries(
                Array.isArray(data) ? data : data.results || []
            );
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to load delivery list."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            <h2>Delivery List</h2>
            <p>View student meal deliveries for the selected date.</p>

            <div style={styles.filter}>
                <label>Select Delivery Date: </label>

                <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    style={styles.input}
                />
            </div>

            {loading && <p>Loading delivery list...</p>}

            {error && <p style={styles.error}>{error}</p>}

            {!loading && !error && (
                <div style={styles.tableContainer}>
                    <table style={styles.table}>
                        <thead>
                            <tr>
                                <th style={styles.th}>Student Name</th>
                                <th style={styles.th}>Meal Type</th>
                                <th style={styles.th}>Meal Name</th>
                                <th style={styles.th}>Delivery Address</th>
                                <th style={styles.th}>Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {deliveries.length > 0 ? (
                                deliveries.map((delivery, index) => (
                                    <tr key={delivery.id || index}>
                                        <td style={styles.td}>
                                            {delivery.student_name}
                                        </td>

                                        <td style={styles.td}>
                                            {delivery.meal_type}
                                        </td>

                                        <td style={styles.td}>
                                            {delivery.meal_name}
                                        </td>

                                        <td style={styles.td}>
                                            {delivery.delivery_address}
                                        </td>

                                        <td style={styles.td}>
                                            {delivery.status}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" style={styles.td}>
                                        No deliveries found for this date.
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

export default DeliveryList;