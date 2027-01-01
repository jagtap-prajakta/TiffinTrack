import React, { useEffect, useState } from "react";
import api from "../../services/api";

function MonthlyBilling() {
    const [bills, setBills] = useState([]);
    const [selectedMonth, setSelectedMonth] = useState(
        new Date().toISOString().slice(0, 7)
    );
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchBills();
    }, [selectedMonth]);

    const fetchBills = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get(
                `/billing/provider/monthly-bills/?month=${selectedMonth}`
            );

            const data = response.data;

            setBills(
                Array.isArray(data) ? data : data.results || []
            );
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to load monthly bills."
            );
        } finally {
            setLoading(false);
        }
    };

    const formatAmount = (amount) => {
        return `₹${Number(amount || 0).toFixed(2)}`;
    };

    return (
        <div style={styles.container}>
            <h2>Monthly Billing</h2>
            <p>View monthly meal bills and payment details.</p>

            <div style={styles.filter}>
                <label>Select Month: </label>

                <input
                    type="month"
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    style={styles.input}
                />
            </div>

            {loading && <p>Loading monthly bills...</p>}

            {error && <p style={styles.error}>{error}</p>}

            {!loading && !error && (
                <div style={styles.tableContainer}>
                    <table style={styles.table}>
                        <thead>
                            <tr>
                                <th style={styles.th}>Student Name</th>
                                <th style={styles.th}>Total Meals</th>
                                <th style={styles.th}>Meal Charges</th>
                                <th style={styles.th}>Other Charges</th>
                                <th style={styles.th}>Total Amount</th>
                                <th style={styles.th}>Payment Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {bills.length > 0 ? (
                                bills.map((bill) => (
                                    <tr key={bill.id}>
                                        <td style={styles.td}>
                                            {bill.student_name}
                                        </td>

                                        <td style={styles.td}>
                                            {bill.total_meals}
                                        </td>

                                        <td style={styles.td}>
                                            {formatAmount(bill.meal_charges)}
                                        </td>

                                        <td style={styles.td}>
                                            {formatAmount(bill.other_charges)}
                                        </td>

                                        <td style={styles.td}>
                                            <strong>
                                                {formatAmount(bill.total_amount)}
                                            </strong>
                                        </td>

                                        <td style={styles.td}>
                                            <span
                                                style={
                                                    bill.payment_status?.toLowerCase() === "paid"
                                                        ? styles.paid
                                                        : styles.pending
                                                }
                                            >
                                                {bill.payment_status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" style={styles.td}>
                                        No bills found for this month.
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
    paid: {
        color: "green",
        fontWeight: "bold"
    },
    pending: {
        color: "#d97706",
        fontWeight: "bold"
    },
    error: {
        color: "red"
    }
};

export default MonthlyBilling;