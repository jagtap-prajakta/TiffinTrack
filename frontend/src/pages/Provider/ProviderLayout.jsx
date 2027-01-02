import { NavLink, Outlet, useNavigate } from 'react-router-dom'

function ProviderLayout() {
  const navigate = useNavigate()

  const currentUser = JSON.parse(
    localStorage.getItem('currentUser') || '{}'
  )

  const providerName =
    currentUser.name ||
    currentUser.username ||
    'Provider'

  const handleLogout = () => {
    localStorage.removeItem('currentUser')
    sessionStorage.removeItem('tiffin_access')
    sessionStorage.removeItem('tiffin_refresh')

    navigate('/login')
  }

  const navStyle = ({ isActive }) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '13px 14px',
    marginBottom: '5px',
    borderRadius: '8px',
    textDecoration: 'none',
    fontSize: '13px',
    fontWeight: isActive ? '600' : '400',
    color: isActive ? '#ffffff' : '#52665c',
    background: isActive ? '#18513e' : 'transparent',
    transition: '0.2s'
  })

  return (
    <div className="provider-layout">

      <style>{`
        * {
          box-sizing: border-box;
        }

        .provider-layout {
          display: flex;
          min-height: 100vh;
          background: #f5f6f1;
          font-family: Arial, sans-serif;
          color: #244536;
        }

        .provider-sidebar {
          width: 225px;
          min-width: 225px;
          background: #ffffff;
          border-right: 1px solid #e8ebe5;
          display: flex;
          flex-direction: column;
          padding: 25px 15px 18px;
        }

        .provider-logo {
          font-size: 19px;
          font-weight: bold;
          color: #18513e;
          padding: 0 8px;
          margin-bottom: 32px;
        }

        .provider-section-label {
          font-size: 9px;
          font-weight: bold;
          color: #829087;
          letter-spacing: 0.5px;
          padding: 0 8px;
          margin-bottom: 13px;
        }

        .provider-sidebar-bottom {
          margin-top: auto;
        }

        .provider-help {
          background: #f5f6f1;
          padding: 14px;
          border-radius: 10px;
          margin-bottom: 22px;
        }

        .provider-help h4 {
          margin: 0 0 8px;
          font-size: 12px;
          color: #244536;
        }

        .provider-help p {
          font-size: 10px;
          line-height: 1.6;
          color: #7c8980;
          margin: 0 0 8px;
        }

        .provider-help a {
          color: #18513e;
          font-size: 10px;
          font-weight: bold;
          text-decoration: none;
        }

        .provider-logout {
          border: none;
          background: transparent;
          color: #617269;
          padding: 10px 8px;
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          font-size: 12px;
          width: 100%;
          text-align: left;
        }

        .provider-main {
          flex: 1;
          min-width: 0;
        }

        .provider-topbar {
          height: 62px;
          background: #ffffff;
          border-bottom: 1px solid #e8ebe5;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 28px;
        }

        .provider-breadcrumb {
          font-size: 11px;
          color: #829087;
        }

        .provider-profile {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .provider-bell {
          font-size: 17px;
          color: #617269;
          margin-right: 12px;
        }

        .provider-profile-name {
          font-size: 12px;
          font-weight: bold;
          color: #244536;
        }

        .provider-profile-role {
          font-size: 10px;
          color: #829087;
          margin-top: 4px;
        }

        .provider-content {
          padding: 28px 25px;
          min-height: calc(100vh - 62px);
        }

        @media (max-width: 700px) {
          .provider-sidebar {
            width: 175px;
            min-width: 175px;
            padding: 20px 9px;
          }

          .provider-topbar {
            padding: 0 15px;
          }

          .provider-content {
            padding: 18px 12px;
          }
        }

        @media (max-width: 480px) {
          .provider-sidebar {
            width: 65px;
            min-width: 65px;
            padding: 18px 7px;
          }

          .provider-logo {
            font-size: 0;
            padding: 0;
            text-align: center;
          }

          .provider-logo::after {
            content: 'TT';
            font-size: 18px;
          }

          .provider-section-label,
          .provider-help,
          .provider-nav-text,
          .provider-logout-text {
            display: none;
          }

          .provider-nav-link {
            justify-content: center;
            padding: 13px 5px !important;
          }

          .provider-logout {
            justify-content: center;
          }

          .provider-profile-role,
          .provider-breadcrumb {
            display: none;
          }
        }
      `}</style>

      {/* SIDEBAR */}
      <aside className="provider-sidebar">

        <div className="provider-logo">
          ⚕ TiffinTrack
        </div>

        <div className="provider-section-label">
          PROVIDER WORKSPACE
        </div>

        <nav>

          <NavLink
            to="/provider-dashboard"
            end
            className="provider-nav-link"
            style={navStyle}
          >
            <span>▦</span>
            <span className="provider-nav-text">Overview</span>
          </NavLink>

          <NavLink
            to="/provider-meal-management"
            className="provider-nav-link"
            style={navStyle}
          >
            <span>♜</span>
            <span className="provider-nav-text">Meal management</span>
          </NavLink>

          <NavLink
            to="/provider-billing"
            className="provider-nav-link"
            style={navStyle}
          >
            <span>▤</span>
            <span className="provider-nav-text">Billing & payments</span>
          </NavLink>

        </nav>

        <div className="provider-sidebar-bottom">

          <div className="provider-help">
            <h4>A little help?</h4>
            <p>
              Cutoffs, credits and more.
              We've got you covered.
            </p>
            <a href="mailto:support@tiffintrack.com">
              Help & support ↗
            </a>
          </div>

          <button
            className="provider-logout"
            onClick={handleLogout}
          >
            <span>⇥</span>
            <span className="provider-logout-text">Log out</span>
          </button>

        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="provider-main">

        <header className="provider-topbar">

          <div className="provider-breadcrumb">
            Workspace&nbsp; / &nbsp;Provider
          </div>

          <div className="provider-profile">

            <span className="provider-bell">♧</span>

            <div>
              <div className="provider-profile-name">
                {providerName}
              </div>

              <div className="provider-profile-role">
                Provider · Pune
              </div>
            </div>

          </div>

        </header>

        <section className="provider-content">
          <Outlet />
        </section>

      </main>

    </div>
  )
}

export default ProviderLayout