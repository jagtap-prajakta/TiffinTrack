import React, { useEffect, useState } from "react";
import api from "../services/api";

function ProviderDashboard() {
    const [mealPlans, setMealPlans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            setError("");

            // Fetch provider meal plans
            const response = await api.get("/provider/meal-plans/");

            const data = response.data;
            setMealPlans(
                Array.isArray(data) ? data : data.results || []
            );
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to load dashboard information."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="provider-dashboard">

            <div className="dashboard-heading">
                <div>
                    <h1>Your kitchen, at a glance</h1>
                    <p>
                        Everything you need to run a well-planned meal service.
                    </p>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="dashboard-cards">

                <div className="summary-card green-card">
                    <p>Meals to prepare</p>
                    <h2>—</h2>
                    <span>Today's meal count</span>
                </div>

                <div className="summary-card">
                    <p>Enrolled students</p>
                    <h2>—</h2>
                    <span>Active meal subscriptions</span>
                </div>

                <div className="summary-card">
                    <p>Meals skipped today</p>
                    <h2>—</h2>
                    <span>Approved cancellations</span>
                </div>

                <div className="summary-card">
                    <p>Pending collections</p>
                    <h2>—</h2>
                    <span>Outstanding student bills</span>
                </div>

            </div>

            {/* Today's Kitchen Plan */}
            <div className="dashboard-grid">

                <div className="dashboard-panel kitchen-panel">

                    <h3>Today's kitchen plan</h3>

                    <div className="meal-row">
                        <div>
                            <h2>—</h2>
                        </div>

                        <div className="meal-info">
                            <strong>Lunch</strong>
                            <p>Today's lunch preparation</p>
                        </div>

                        <span className="meal-status">Pending data</span>
                    </div>

                    <div className="meal-row">
                        <div>
                            <h2>—</h2>
                        </div>

                        <div className="meal-info">
                            <strong>Dinner</strong>
                            <p>Today's dinner preparation</p>
                        </div>

                        <span className="meal-status">Pending data</span>
                    </div>

                </div>

                {/* Quick Action */}
                <div className="dashboard-panel action-panel">

                    <h3>A smoother service starts here.</h3>

                    <p>
                        Update your menu and review student
                        meal subscriptions before preparation.
                    </p>

                    <button
                        onClick={() =>
                            window.location.href =
                            "/provider-meal-management"
                        }
                    >
                        Manage today's meals →
                    </button>

                    <a href="/provider-billing">
                        Review student bills
                    </a>

                </div>

            </div>

            {/* Weekly Preparation */}
            <div className="dashboard-grid bottom-grid">

                <div className="dashboard-panel preparation-panel">

                    <h3>Preparation this week</h3>

                    <p className="panel-subtitle">
                        Weekly meal preparation overview
                    </p>

                    <div className="weekly-placeholder">
                        <p>
                            Weekly preparation statistics will
                            appear here once the dashboard API
                            is connected.
                        </p>
                    </div>

                </div>

                {/* Reminder */}
                <div className="dashboard-panel reminder-panel">

                    <h3>Keep in mind</h3>

                    <div className="reminder-box">
                        <strong>Meal planning reminder</strong>
                        <p>
                            Review your daily menu and approved
                            meal skips before preparing meals.
                        </p>
                    </div>

                    <hr />

                    <p className="next-task">
                        Next task
                    </p>

                    <strong>Review today's meal plan</strong>

                </div>

            </div>

            {loading && (
                <p className="dashboard-message">
                    Loading meal plans...
                </p>
            )}

            {error && (
                <p className="dashboard-error">{error}</p>
            )}

            <style>{`

                .provider-dashboard {
                    color: #244b3b;
                }

                .dashboard-heading {
                    margin-bottom: 25px;
                }

                .dashboard-heading h1 {
                    font-size: 25px;
                    margin-bottom: 8px;
                }

                .dashboard-heading p {
                    color: #829087;
                    font-size: 13px;
                }

                .dashboard-cards {
                    display: grid;
                    grid-template-columns:
                        repeat(4, minmax(0, 1fr));
                    gap: 15px;
                    margin-bottom: 20px;
                }

                .summary-card {
                    background: white;
                    padding: 20px;
                    border-radius: 10px;
                    min-height: 120px;
                    box-shadow: 0 2px 8px #183c3008;
                }

                .summary-card p {
                    font-size: 12px;
                    color: #758278;
                }

                .summary-card h2 {
                    font-size: 25px;
                    margin: 12px 0 7px;
                }

                .summary-card span {
                    font-size: 10px;
                    color: #829087;
                }

                .green-card {
                    background: #174b3a;
                    color: white;
                }

                .green-card p,
                .green-card span {
                    color: #d1e2d7;
                }

                .dashboard-grid {
                    display: grid;
                    grid-template-columns: 1.5fr 1fr;
                    gap: 18px;
                    margin-bottom: 20px;
                }

                .dashboard-panel {
                    background: white;
                    border-radius: 10px;
                    padding: 20px;
                    box-shadow: 0 2px 8px #183c3008;
                }

                .dashboard-panel h3 {
                    font-size: 15px;
                    margin-bottom: 18px;
                }

                .meal-row {
                    display: flex;
                    align-items: center;
                    gap: 15px;
                    padding: 13px;
                    background: #f5f7f2;
                    border-radius: 8px;
                    margin-bottom: 10px;
                }

                .meal-row h2 {
                    font-size: 22px;
                }

                .meal-info {
                    flex: 1;
                }

                .meal-info strong {
                    font-size: 13px;
                }

                .meal-info p {
                    font-size: 11px;
                    color: #859087;
                    margin-top: 5px;
                }

                .meal-status {
                    font-size: 10px;
                    background: #e8f1e9;
                    padding: 7px 10px;
                    border-radius: 5px;
                }

                .action-panel {
                    background: #e9f2e9;
                }

                .action-panel p {
                    font-size: 12px;
                    color: #748378;
                    line-height: 1.7;
                    margin-bottom: 18px;
                }

                .action-panel button {
                    width: 100%;
                    padding: 12px;
                    background: #174b3a;
                    color: white;
                    border: none;
                    border-radius: 6px;
                    cursor: pointer;
                    font-size: 12px;
                }

                .action-panel a {
                    display: block;
                    text-align: center;
                    margin-top: 15px;
                    font-size: 11px;
                    color: #174b3a;
                    text-decoration: none;
                }

                .panel-subtitle {
                    color: #829087;
                    font-size: 11px;
                }

                .weekly-placeholder {
                    min-height: 120px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    text-align: center;
                    color: #829087;
                    font-size: 12px;
                    line-height: 1.6;
                    padding: 15px;
                    background: #f5f7f2;
                    border-radius: 8px;
                }

                .reminder-box {
                    background: #f5f7f2;
                    padding: 15px;
                    border-radius: 7px;
                }

                .reminder-box strong {
                    font-size: 12px;
                }

                .reminder-box p {
                    font-size: 11px;
                    color: #829087;
                    line-height: 1.6;
                    margin-top: 8px;
                }

                .reminder-panel hr {
                    border: 0;
                    border-top: 1px solid #e7eae4;
                    margin: 18px 0;
                }

                .next-task {
                    font-size: 10px;
                    color: #829087;
                    margin-bottom: 8px;
                }

                .reminder-panel > strong {
                    font-size: 12px;
                }

                .dashboard-message,
                .dashboard-error {
                    margin-top: 15px;
                    font-size: 12px;
                }

                .dashboard-error {
                    color: #c0392b;
                }

                @media (max-width: 950px) {
                    .dashboard-cards {
                        grid-template-columns:
                            repeat(2, minmax(0, 1fr));
                    }

                    .dashboard-grid {
                        grid-template-columns: 1fr;
                    }
                }

                @media (max-width: 500px) {
                    .dashboard-cards {
                        grid-template-columns: 1fr;
                    }
                }

            `}</style>

        </div>
    );
}

export default ProviderDashboard;