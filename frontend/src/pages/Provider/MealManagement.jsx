import React, { useEffect, useState } from "react";
import api from "../services/api";

function MealManagement() {
    const today = new Date().toISOString().split("T")[0];

    const [date, setDate] = useState(today);
    const [menu, setMenu] = useState({
        breakfast_available: false,
        breakfast_menu: "",
        lunch_available: true,
        lunch_menu: "",
        dinner_available: true,
        dinner_menu: ""
    });

    const [menuId, setMenuId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        fetchMenu();
    }, [date]);

    const fetchMenu = async () => {
        try {
            setLoading(true);
            setError("");
            setMessage("");

            const response = await api.get(
                `/meals/provider/daily-menus/?date=${date}`
            );

            const data = response.data;
            const menus = Array.isArray(data)
                ? data
                : data.results || [];

            if (menus.length > 0) {
                const existing = menus[0];

                setMenuId(existing.id);

                setMenu({
                    breakfast_available: existing.breakfast_available,
                    breakfast_menu: existing.breakfast_menu,
                    lunch_available: existing.lunch_available,
                    lunch_menu: existing.lunch_menu,
                    dinner_available: existing.dinner_available,
                    dinner_menu: existing.dinner_menu
                });
            } else {
                setMenuId(null);

                setMenu({
                    breakfast_available: false,
                    breakfast_menu: "",
                    lunch_available: true,
                    lunch_menu: "",
                    dinner_available: true,
                    dinner_menu: ""
                });
            }
        } catch (err) {
            setError("Unable to load daily menu.");
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setMenu({
            ...menu,
            [name]: type === "checkbox" ? checked : value
        });
    };

    const saveMenu = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setMessage("");

            const payload = {
                date,
                ...menu
            };

            if (menuId) {
                await api.put(
                    `/meals/provider/daily-menus/${menuId}/`,
                    payload
                );
            } else {
                await api.post(
                    "/meals/provider/daily-menus/",
                    payload
                );
            }

            setMessage("Today's menu saved successfully!");
            await fetchMenu();

        } catch (err) {
            const data = err.response?.data;

            setError(
                typeof data === "string"
                    ? data
                    : data?.date?.[0] ||
                      data?.detail ||
                      "Unable to save menu. Please check your entries."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="meal-management">

            <div className="page-heading">
                <h1>Meal management</h1>
                <p>
                    Keep your menu fresh and your preparation on track.
                </p>
            </div>

            {/* Service Date */}
            <div className="service-date">
                <div>
                    <strong>Service date</strong>
                    <input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                    />
                </div>

                <span>Daily kitchen menu</span>
            </div>

            <div className="meal-grid">

                {/* Menu Form */}
                <form onSubmit={saveMenu} className="menu-panel">

                    <div className="panel-heading">
                        <h3>What's cooking today?</h3>
                        <span className="published-status">
                            {menuId ? "Saved menu" : "New menu"}
                        </span>
                    </div>

                    <label>Breakfast menu</label>
                    <textarea
                        name="breakfast_menu"
                        value={menu.breakfast_menu}
                        onChange={handleChange}
                        disabled={!menu.breakfast_available}
                        placeholder="Enter breakfast menu"
                    />

                    <label className="checkbox-label">
                        <input
                            type="checkbox"
                            name="breakfast_available"
                            checked={menu.breakfast_available}
                            onChange={handleChange}
                        />
                        Breakfast available
                    </label>

                    <label>Lunch menu</label>
                    <textarea
                        name="lunch_menu"
                        value={menu.lunch_menu}
                        onChange={handleChange}
                        disabled={!menu.lunch_available}
                        placeholder="Enter lunch menu"
                    />

                    <label className="checkbox-label">
                        <input
                            type="checkbox"
                            name="lunch_available"
                            checked={menu.lunch_available}
                            onChange={handleChange}
                        />
                        Lunch available
                    </label>

                    <label>Dinner menu</label>
                    <textarea
                        name="dinner_menu"
                        value={menu.dinner_menu}
                        onChange={handleChange}
                        disabled={!menu.dinner_available}
                        placeholder="Enter dinner menu"
                    />

                    <label className="checkbox-label">
                        <input
                            type="checkbox"
                            name="dinner_available"
                            checked={menu.dinner_available}
                            onChange={handleChange}
                        />
                        Dinner available
                    </label>

                    {message && (
                        <p className="success-message">{message}</p>
                    )}

                    {error && (
                        <p className="error-message">{error}</p>
                    )}

                    <button
                        type="submit"
                        disabled={saving || loading}
                        className="save-button"
                    >
                        {saving ? "Saving..." : "Save & Publish →"}
                    </button>

                </form>

                {/* Preparation Summary */}
                <div className="preparation-panel">

                    <h3>Prepare with confidence.</h3>

                    <p className="small-heading">
                        TODAY'S MEAL COUNTS
                    </p>

                    <div className="count-heading">
                        <span></span>
                        <strong>BREAKFAST</strong>
                        <strong>LUNCH</strong>
                        <strong>DINNER</strong>
                    </div>

                    <div className="count-row">
                        <span>Subscribed</span>
                        <strong>—</strong>
                        <strong>—</strong>
                        <strong>—</strong>
                    </div>

                    <div className="count-row">
                        <span>Approved skips</span>
                        <strong>—</strong>
                        <strong>—</strong>
                        <strong>—</strong>
                    </div>

                    <div className="count-total">
                        <span>To prepare</span>
                        <strong>—</strong>
                        <strong>—</strong>
                        <strong>—</strong>
                    </div>

                    <p className="count-note">
                        Meal counts will be displayed when the
                        provider meal-count API is available.
                    </p>

                </div>

            </div>

            {/* Approved Skips */}
            <div className="skips-panel">

                <div className="panel-heading">
                    <h3>Approved skips · Today</h3>
                    <span>Meal skip records</span>
                </div>

                <div className="table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>STUDENT</th>
                                <th>MEAL</th>
                                <th>REQUESTED ON</th>
                                <th>REASON</th>
                                <th>STATUS</th>
                            </tr>
                        </thead>

                        <tbody>
                            <tr>
                                <td colSpan="5">
                                    Meal skip information will appear
                                    here once the skip API is connected.
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

            </div>

            {loading && (
                <p className="loading-message">
                    Loading menu information...
                </p>
            )}

            <style>{`

                .meal-management {
                    color: #214b3b;
                }

                .page-heading {
                    margin-bottom: 22px;
                }

                .page-heading h1 {
                    font-size: 25px;
                    margin-bottom: 7px;
                }

                .page-heading p {
                    font-size: 12px;
                    color: #859087;
                }

                .service-date {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    background: white;
                    padding: 15px 20px;
                    border-radius: 9px;
                    margin-bottom: 18px;
                }

                .service-date div {
                    display: flex;
                    align-items: center;
                    gap: 18px;
                }

                .service-date strong {
                    font-size: 12px;
                }

                .service-date input {
                    padding: 9px;
                    border: 1px solid #dce4da;
                    border-radius: 5px;
                }

                .service-date span {
                    font-size: 11px;
                    color: #849087;
                }

                .meal-grid {
                    display: grid;
                    grid-template-columns: 1.5fr 1fr;
                    gap: 18px;
                    margin-bottom: 18px;
                }

                .menu-panel,
                .skips-panel {
                    background: white;
                    padding: 20px;
                    border-radius: 10px;
                }

                .panel-heading {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    margin-bottom: 20px;
                }

                .panel-heading h3 {
                    font-size: 15px;
                }

                .published-status {
                    background: #e6f1e7;
                    color: #286344;
                    padding: 6px 10px;
                    border-radius: 5px;
                    font-size: 10px;
                }

                .menu-panel > label:not(.checkbox-label) {
                    display: block;
                    font-size: 11px;
                    font-weight: bold;
                    margin: 13px 0 7px;
                }

                .menu-panel textarea {
                    width: 100%;
                    min-height: 55px;
                    resize: vertical;
                    padding: 11px;
                    border: 1px solid #e4e9df;
                    border-radius: 6px;
                    background: #f7f8f4;
                    font-family: inherit;
                    font-size: 12px;
                }

                .menu-panel textarea:disabled {
                    opacity: 0.55;
                }

                .checkbox-label {
                    display: flex;
                    align-items: center;
                    gap: 7px;
                    margin-top: 7px;
                    font-size: 10px;
                    color: #66766b;
                }

                .save-button {
                    width: 100%;
                    padding: 12px;
                    margin-top: 18px;
                    border: none;
                    border-radius: 6px;
                    background: #174b3a;
                    color: white;
                    font-weight: bold;
                    cursor: pointer;
                }

                .save-button:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }

                .preparation-panel {
                    background: #174b3a;
                    color: white;
                    padding: 22px;
                    border-radius: 10px;
                }

                .preparation-panel h3 {
                    font-size: 16px;
                    margin-bottom: 25px;
                }

                .small-heading {
                    font-size: 9px;
                    color: #c4d9cc;
                    margin-bottom: 20px;
                }

                .count-heading,
                .count-row,
                .count-total {
                    display: grid;
                    grid-template-columns: 1.2fr repeat(3, 1fr);
                    gap: 5px;
                    align-items: center;
                    text-align: center;
                    font-size: 10px;
                    margin-bottom: 17px;
                }

                .count-row span,
                .count-total span {
                    text-align: left;
                }

                .count-total {
                    padding: 13px 8px;
                    background: #28634e;
                    border-radius: 6px;
                    font-size: 12px;
                }

                .count-note {
                    font-size: 10px;
                    color: #c4d9cc;
                    line-height: 1.6;
                }

                .skips-panel {
                    margin-bottom: 20px;
                }

                .skips-panel table {
                    width: 100%;
                    border-collapse: collapse;
                }

                .skips-panel th {
                    text-align: left;
                    font-size: 9px;
                    color: #859087;
                    padding: 12px 8px;
                    border-bottom: 1px solid #e9eee8;
                }

                .skips-panel td {
                    text-align: center;
                    padding: 20px 8px;
                    color: #859087;
                    font-size: 11px;
                }

                .success-message {
                    color: #23834c;
                    font-size: 12px;
                    margin-top: 12px;
                }

                .error-message {
                    color: #c0392b;
                    font-size: 12px;
                    margin-top: 12px;
                }

                .loading-message {
                    color: #718078;
                    font-size: 12px;
                }

                @media (max-width: 850px) {
                    .meal-grid {
                        grid-template-columns: 1fr;
                    }

                    .service-date {
                        align-items: flex-start;
                        gap: 12px;
                        flex-direction: column;
                    }
                }

            `}</style>

        </div>
    );
}

export default MealManagement;