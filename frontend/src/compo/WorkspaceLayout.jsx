import { NavLink, useNavigate } from 'react-router-dom'
import { FiGrid, FiCoffee, FiCalendar, FiFileText, FiLogOut, FiBell, FiUsers } from 'react-icons/fi'
import { LuUtensils } from 'react-icons/lu'
import { useAuth } from '../context/AuthContext'

export default function WorkspaceLayout({ role, title, subtitle, children, pageLabel }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const student = role === 'STUDENT'
  const provider = role === 'PROVIDER'
  const items = student
    ? [['/student/dashboard','Overview',FiGrid],['/student/plans','Meal plans & menu',FiCoffee],['/student/skips','Meal skips',FiCalendar],['/student/billing','Billing & payments',FiFileText]]
    : provider
      ? [['/provider/dashboard','Overview',FiGrid],['/provider/meals','Meal management',FiCoffee],['/provider/billing','Billing & payments',FiFileText]]
      : [['/admin/dashboard','Overview',FiGrid],['/admin/users','User management',FiUsers]]

  const signOut = async () => { await logout(); navigate('/') }
  const initials=(user?.full_name||'').split(' ').map(v=>v[0]).join('').slice(0,2).toUpperCase()

  return (
    <div className="workspace-shell">
      <aside className="sidebar">
        <NavLink className="brand" to="/"><LuUtensils aria-hidden="true" /> <span>TiffinTrack</span></NavLink>
        <div className="workspace-label">{role === 'ADMIN' ? 'ADMIN WORKSPACE' : `${role} WORKSPACE`}</div>
        <nav className="side-nav">
          {items.map(([path, label, Icon]) => (
            <NavLink key={path} to={path} aria-label={label} title={label} className={({isActive}) => isActive ? 'active' : ''}>
              <Icon /> <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="help-card"><strong>A little help?</strong><small>Cutoffs, credits and more.<br/>We've got you covered.</small><b>Help & support ↗</b></div>
          <button className="logout" onClick={signOut}><FiLogOut /> Log out</button>
        </div>
      </aside>
      <main className="workspace-main">
        <header className="workspace-header">
          <div className="breadcrumb">Workspace <span>/</span> {role === 'STUDENT' ? 'Student' : role === 'PROVIDER' ? 'Provider' : 'Admin'}</div>
          <div className="header-actions">
            <button className="icon-button" aria-label="Notifications" onClick={()=>navigate(role==='STUDENT'?'/student/notifications':role==='PROVIDER'?'/provider/notifications':'/admin/notifications')}><FiBell /></button>
            <button className="avatar profile-link" aria-label="Open profile" onClick={()=>navigate(role==='STUDENT'?'/student/profile':role==='PROVIDER'?'/provider/profile':'/admin/users')}>{initials||'U'}</button>
            <button className="user-meta profile-link" onClick={()=>navigate(role==='STUDENT'?'/student/profile':role==='PROVIDER'?'/provider/profile':'/admin/users')}><strong>{user?.full_name || 'User'}</strong><small>{role === 'STUDENT' ? 'Student workspace' : role === 'PROVIDER' ? 'Provider workspace' : 'Admin access'}</small></button>
          </div>
        </header>
        <div className="workspace-content">
          <div className="page-heading"><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>
          {children}
        </div>
      </main>
    </div>
  )
}
