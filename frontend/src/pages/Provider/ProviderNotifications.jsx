import React, { useEffect, useState } from "react";
import api from "../../services/api";

function ProviderNotifications() {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get(
                "/notifications/provider/"
            );

            const data = response.data;

            setNotifications(
                Array.isArray(data) ? data : data.results || []
            );
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to load notifications."
            );
        } finally {
            setLoading(false);
        }
    };

    const markAsRead = async (id) => {
        try {
            await api.patch(
                `/notifications/${id}/`,
                { is_read: true }
            );

            setNotifications((previous) =>
                previous.map((notification) =>
                    notification.id === id
                        ? { ...notification, is_read: true }
                        : notification
                )
            );
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to update notification."
            );
        }
    };

    return (
        <div style={styles.container}>
            <h2>Notifications</h2>
            <p>Stay updated with your tiffin service activities.</p>

            {loading && <p>Loading notifications...</p>}

            {error && <p style={styles.error}>{error}</p>}

            {!loading && !error && (
                <div style={styles.list}>
                    {notifications.length > 0 ? (
                        notifications.map((notification) => (
                            <div
                                key={notification.id}
                                style={{
                                    ...styles.card,
                                    backgroundColor: notification.is_read
                                        ? "#ffffff"
                                        : "#eff6ff"
                                }}
                            >
                                <div style={styles.cardHeader}>
                                    <h3>{notification.title}</h3>

                                    {!notification.is_read && (
                                        <span style={styles.unread}>
                                            New
                                        </span>
                                    )}
                                </div>

                                <p>{notification.message}</p>

                                <small>
                                    {notification.created_at
                                        ? new Date(
                                              notification.created_at
                                          ).toLocaleString()
                                        : ""}
                                </small>

                                {!notification.is_read && (
                                    <button
                                        onClick={() =>
                                            markAsRead(notification.id)
                                        }
                                        style={styles.button}
                                    >
                                        Mark as Read
                                    </button>
                                )}
                            </div>
                        ))
                    ) : (
                        <p>No notifications available.</p>
                    )}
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
    list: {
        marginTop: "20px"
    },
    card: {
        padding: "18px",
        marginBottom: "15px",
        border: "1px solid #ddd",
        borderRadius: "8px"
    },
    cardHeader: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center"
    },
    unread: {
        color: "#2563eb",
        fontWeight: "bold"
    },
    button: {
        display: "block",
        marginTop: "12px",
        padding: "8px 12px",
        backgroundColor: "#2563eb",
        color: "white",
        border: "none",
        borderRadius: "5px",
        cursor: "pointer"
    },
    error: {
        color: "darkred"
    }
};

export default ProviderNotifications;
