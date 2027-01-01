import React, { useEffect, useState } from "react";
import api from "../../services/api";

function ProviderReports() {
    const [report, setReport] = useState(null);
    const [selectedMonth, setSelectedMonth] = useState(
        new Date().toISOString().slice(0, 7)
    );
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchReport();
    }, [selectedMonth]);

    const fetchReport = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get(
                `/reports/provider/?month=${selectedMonth}`
            );

            setReport(response.data);
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to load provider reports."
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
            <h2>Provider Reports</h2>
            <p>View your monthly business and meal performance.</p>

            <div style={styles.filter}>
                <label>Select Month: </label>

                <input
                    type="month"
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    style={styles.input}
                />
            </div>

            {loading && <p>Loading reports...</p>}

            {error && <p style={styles.error}>{error}</p>}

            {!loading && !error && report && (
                <>
                    <div style={styles.cards}>
                        <div style={styles.card}>
                            <h3>Total Students</h3>
                            <p>{report.total_students ?? 0}</p>
                        </div>

                        <div style={styles.card}>
                            <h3>Total Meals</h3>
                            <p>{report.total_meals ?? 0}</p>
                        </div>

                        <div style={styles.card}>
                            <h3>Total Revenue</h3>
                            <p>{formatAmount(report.total_revenue)}</p>
                        </div>

                        <div style={styles.card}>
                            <h3>Pending Payments</h3>
                            <p>{formatAmount(report.pending_payments)}</p>
                        </div>
                    </div>

                    <div style={styles.details}>
                        <h3>Monthly Summary</h3>

                        <p>
                            <strong>Lunch Meals:</strong>{" "}
                            {report.lunch_meals ?? 0}
                        </p>

                        <p>
                            <strong>Dinner Meals:</strong>{" "}
                            {report.dinner_meals ?? 0}
                        </p>

                        <p>
                            <strong>Paid Amount:</strong>{" "}
                            {formatAmount(report.paid_amount)}
                        </p>

                        <p>
                            <strong>Unpaid Amount:</strong>{" "}
                            {formatAmount(report.unpaid_amount)}
                        </p>
                    </div>
                </>
            )}

            {!loading && !error && !report && (
                <p>No report data available for this month.</p>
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
    cards: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
        gap: "15px",
        marginTop: "20px"
    },
    card: {
        padding: "20px",
        backgroundColor: "#f1f5f9",
        borderRadius: "8px",
        border: "1px solid #ddd"
    },
    details: {
        marginTop: "25px",
        padding: "20px",
        border: "1px solid #ddd",
        borderRadius: "8px"
    },
    error: {
        color: "red"
    }
};

export default ProviderReports;