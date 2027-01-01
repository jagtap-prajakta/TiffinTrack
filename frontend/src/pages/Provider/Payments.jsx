import React, { useEffect, useState } from "react";
import api from "../../services/api";

function Payments() {
    const [payments, setPayments] = useState([]);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchPayments();
    }, []);

    const fetchPayments = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get(
                "/billing/provider/payments/"
            );

            const data = response.data;

            setPayments(
                Array.isArray(data) ? data : data.results || []
            );
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to load payment records."
            );
        } finally {
            setLoading(false);
        }
    };

    const filteredPayments = payments.filter((payment) => {
        const studentName = payment.student_name || "";
        const transactionId = payment.transaction_id || "";

        const matchesSearch =
            studentName.toLowerCase().includes(search.toLowerCase()) ||
            transactionId.toLowerCase().includes(search.toLowerCase());

        const matchesStatus =
            statusFilter === "All" ||
            payment.payment_status?.toLowerCase() ===
                statusFilter.toLowerCase();

        return matchesSearch && matchesStatus;
    });

    return (
        <div style={styles.container}>
            <h2>Payment Management</h2>
            <p>View and monitor student payment transactions.</p>

            <div style={styles.filters}>
                <input
                    type="text"
                    placeholder="Search student or transaction ID"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={styles.input}
                />

                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    style={styles.input}
                >
                    <option value="All">All Payments</option>
                    <option value="Paid">Paid</option>
                    <option value="Pending">Pending</option>
                    <option value="Failed">Failed</option>
                </select>
            </div>

            {loading && <p>Loading payments...</p>}

            {error && <p style={styles.error}>{error}</p>}

            {!loading && !error && (
                <div style={styles.tableContainer}>
                    <table style={styles.table}>
                        <thead>
                            <tr>
                                <th style={styles.th}>Student Name</th>
                                <th style={styles.th}>Transaction ID</th>
                                <th style={styles.th}>Payment Date</th>
                                <th style={styles.th}>Amount</th>
                                <th style={styles.th}>Payment Method</th>
                                <th style={styles.th}>Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredPayments.length > 0 ? (
                                filteredPayments.map((payment) => (
                                    <tr key={payment.id}>
                                        <td style={styles.td}>
                                            {payment.student_name}
                                        </td>

                                        <td style={styles.td}>
                                            {payment.transaction_id || "-"}
                                        </td>

                                        <td style={styles.td}>
                                            {payment.payment_date}
                                        </td>

                                        <td style={styles.td}>
                                            ₹{Number(
                                                payment.amount || 0
                                            ).toFixed(2)}
                                        </td>

                                        <td style={styles.td}>
                                            {payment.payment_method || "-"}
                                        </td>

                                        <td style={styles.td}>
                                            <span style={styles.status}>
                                                {payment.payment_status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" style={styles.td}>
                                        No payment records found.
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
    filters: {
        display: "flex",
        gap: "12px",
        margin: "20px 0",
        flexWrap: "wrap"
    },
    input: {
        padding: "10px",
        border: "1px solid #ccc",
        borderRadius: "5px"
    },
    tableContainer: {
        overflowX: "auto"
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

export default Payments;