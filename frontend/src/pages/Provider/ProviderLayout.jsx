import React from "react";
import { NavLink, Outlet } from "react-router-dom";

const navigation = [
    {
        name: "Overview",
        path: "/provider-dashboard",
        icon: "▦"
    },
    {
        name: "Meal Management",
        path: "/provider-meal-management",
        icon: "♨"
    },
    {
        name: "Billing & Payments",
        path: "/provider-billing",
        icon: "▤"
    }
];

function ProviderLayout() {
    return (
        <div className="provider-layout">

            {/* Sidebar */}
            <aside className="provider-sidebar">

                <div className="provider-logo">
                    <span>♨</span>
                    <div>
                        <h2>TiffinTrack</h2>
                        <p>Provider Workspace</p>
                    </div>
                </div>

                <div className="sidebar-heading">
                    PROVIDER WORKSPACE
                </div>

                <nav className="provider-navigation">
                    {navigation.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                isActive ? "nav-item active" : "nav-item"
                            }
                        >
                            <span className="nav-icon">{item.icon}</span>
                            {item.name}
                        </NavLink>
                    ))}
                </nav>

                <div className="sidebar-help">
                    <h4>A little help?</h4>
                    <p>
                        Questions about your meals,
                        billing or students?
                    </p>
                    <a href="mailto:support@tiffintrack.com">
                        Help & support →
                    </a>
                </div>

                <button
                    className="provider-logout"
                    onClick={() => {
                        sessionStorage.removeItem("tiffin_access");
                        sessionStorage.removeItem("tiffin_refresh");
                        window.location.href = "/login";
                    }}
                >
                    ↪ &nbsp; Logout
                </button>

            </aside>

            {/* Main Section */}
            <main className="provider-main">

                <header className="provider-header">
                    <div>
                        <span>Workspace</span>
                        <span className="header-separator">/</span>
                        <strong>Provider</strong>
                    </div>

                    <div className="provider-profile">
                        <span className="notification-icon">♧</span>

                        <div>
                            <strong>Tiffin Provider</strong>
                            <p>Provider Account</p>
                        </div>

                        <div className="profile-avatar">
                            P
                        </div>
                    </div>
                </header>

                <section className="provider-content">
                    <Outlet />
                </section>

            </main>

            {/* Layout Styling */}
            <style>{`

                * {
                    box-sizing: border-box;
                }

                .provider-layout {
                    display: flex;
                    min-height: 100vh;
                    background: #f5f6f0;
                    font-family: Arial, sans-serif;
                    color: #183c30;
                }

                .provider-sidebar {
                    width: 235px;
                    min-width: 235px;
                    background: #174b3a;
                    color: white;
                    padding: 25px 16px;
                    display: flex;
                    flex-direction: column;
                }

                .provider-logo {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    margin-bottom: 55px;
                    padding: 0 8px;
                }

                .provider-logo > span {
                    font-size: 29px;
                }

                .provider-logo h2 {
                    font-size: 19px;
                }

                .provider-logo p {
                    font-size: 11px;
                    color: #c4d8cd;
                    margin-top: 4px;
                }

                .sidebar-heading {
                    font-size: 10px;
                    letter-spacing: 1px;
                    color: #b8d0c2;
                    margin: 0 8px 15px;
                }

                .provider-navigation {
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                }

                .nav-item {
                    display: flex;
                    align-items: center;
                    gap: 13px;
                    padding: 13px 12px;
                    text-decoration: none;
                    color: #e0ebe4;
                    font-size: 13px;
                    border-radius: 7px;
                    transition: 0.2s;
                }

                .nav-item:hover,
                .nav-item.active {
                    background: #28634e;
                    color: white;
                }

                .nav-icon {
                    font-size: 19px;
                    width: 22px;
                    text-align: center;
                }

                .sidebar-help {
                    margin-top: auto;
                    background: #28634e;
                    padding: 15px;
                    border-radius: 8px;
                    margin-bottom: 20px;
                }

                .sidebar-help h4 {
                    font-size: 12px;
                    margin-bottom: 8px;
                }

                .sidebar-help p {
                    font-size: 11px;
                    line-height: 1.6;
                    color: #d3e3d9;
                    margin-bottom: 10px;
                }

                .sidebar-help a {
                    color: white;
                    font-size: 11px;
                    text-decoration: none;
                }

                .provider-logout {
                    background: transparent;
                    border: none;
                    border-top: 1px solid #638273;
                    color: white;
                    padding: 20px 8px 5px;
                    text-align: left;
                    cursor: pointer;
                    font-size: 13px;
                }

                .provider-main {
                    flex: 1;
                    min-width: 0;
                }

                .provider-header {
                    height: 75px;
                    background: white;
                    border-bottom: 1px solid #e8e9e1;
                    padding: 0 35px;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                }

                .provider-header > div:first-child {
                    font-size: 12px;
                    color: #7d897f;
                }

                .header-separator {
                    margin: 0 10px;
                }

                .provider-header strong {
                    color: #244b3b;
                }

                .provider-profile {
                    display: flex;
                    align-items: center;
                    gap: 15px;
                }

                .notification-icon {
                    font-size: 20px;
                }

                .provider-profile strong {
                    font-size: 12px;
                }

                .provider-profile p {
                    font-size: 10px;
                    color: #879187;
                    margin-top: 4px;
                }

                .profile-avatar {
                    width: 36px;
                    height: 36px;
                    background: #dcebe1;
                    color: #174b3a;
                    border-radius: 50%;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    font-weight: bold;
                }

                .provider-content {
                    padding: 30px 35px;
                }

                @media (max-width: 700px) {
                    .provider-sidebar {
                        width: 180px;
                        min-width: 180px;
                        padding: 18px 10px;
                    }

                    .provider-header {
                        padding: 0 15px;
                    }

                    .provider-content {
                        padding: 20px 15px;
                    }
                }

            `}</style>

        </div>
    );
}

export default ProviderLayout;