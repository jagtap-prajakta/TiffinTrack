import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import WorkspaceLayout from '../components/WorkspaceLayout'

const apiError = (error, fallback) => {
  const data = error.response?.data
  if (typeof data?.detail === 'string') return data.detail
  const messages = Object.values(data || {}).flatMap(value => Array.isArray(value) ? value : [value])
  return messages.filter(value => typeof value === 'string').join(' ') || fallback
}

export function AdminDashboard({userManagementOnly=false}) {
  const [summary,setSummary]=useState(null); const [users,setUsers]=useState([])
  const [message,setMessage]=useState('')
  const [query,setQuery]=useState('')
  const [roleFilter,setRoleFilter]=useState('ALL')
  const [showAddUser,setShowAddUser]=useState(false)
  const [creatingUser,setCreatingUser]=useState(false)
  const [newUser,setNewUser]=useState({full_name:'',email:'',mobile:'',role:'STUDENT',password:'',confirm_password:''})
  const navigate=useNavigate()
  const [loading,setLoading]=useState(true)
  useEffect(()=>{
    let active=true
    Promise.all([api.get('/auth/dashboard/'),api.get('/auth/admin/users/')]).then(([summaryResponse,userResponse])=>{
      if(!active)return
      setSummary(summaryResponse.data)
      setUsers(userResponse.data.results||userResponse.data)
      setMessage('')
    }).catch(error=>{if(active)setMessage(apiError(error,'Unable to load admin workspace data.'))})
      .finally(()=>{if(active)setLoading(false)})
    return ()=>{active=false}
  },[])
  const runAction=async(user,action)=>{
    if(!user.id) return
    try{
      await api.post(`/auth/admin/users/${user.id}/action/`,{action})
      setMessage(`User ${action} action completed.`)
      const response=await api.get('/auth/admin/users/')
      setUsers(response.data.results||response.data)
    }catch(error){
      setMessage(apiError(error,'Unable to update user.'))
    }
  }
  const filteredUsers=users.filter(u=>(roleFilter==='ALL'||u.role===roleFilter)&&`${u.full_name} ${u.email} ${u.role}`.toLowerCase().includes(query.toLowerCase()))
  const recentUsers=[...users].filter(user=>user.created_at).sort((a,b)=>b.created_at.localeCompare(a.created_at)).slice(0,3)
  const createUser=async(event)=>{
    event.preventDefault()
    setMessage('')
    if(newUser.password!==newUser.confirm_password){setMessage('Passwords do not match.');return}
    setCreatingUser(true)
    try{
      await api.post('/auth/register/',newUser)
      const [summaryResponse,userResponse]=await Promise.all([api.get('/auth/dashboard/'),api.get('/auth/admin/users/')])
      setSummary(summaryResponse.data)
      setUsers(userResponse.data.results||userResponse.data)
      setNewUser({full_name:'',email:'',mobile:'',role:'STUDENT',password:'',confirm_password:''})
      setShowAddUser(false)
      setMessage('User account created successfully.')
    }catch(error){setMessage(apiError(error,'Unable to create the user account.'))}
    finally{setCreatingUser(false)}
  }
  return <WorkspaceLayout role="ADMIN" title={userManagementOnly?'User management':'Workspace overview'} subtitle={userManagementOnly?'Manage registered student, provider, and admin accounts.':'Manage the people who keep TiffinTrack running.'}>
    {message&&<div className="notice" role="status">{message}</div>}
    {!userManagementOnly&&<section className="metric-row admin-metrics">
      <article className="metric featured"><small>Total users</small><h2>{loading?'—':summary?.total_users??0}</h2><p>Across all workspaces</p></article>
      <article className="metric"><small>Students</small><h2>{loading?'—':summary?.students??0}</h2><p>Registered students</p></article>
      <article className="metric"><small>Tiffin providers</small><h2>{loading?'—':summary?.providers??0}</h2><p>{loading?'Loading':`${summary?.pending_providers??0} pending approval`}</p></article>
      <article className="metric"><small>Administrators</small><h2>{loading?'—':users.filter(u=>u.role==='ADMIN').length}</h2><p>Role-based access enabled</p></article>
    </section>}
    <article className="card user-management" aria-busy={loading}>
      <div className="card-heading"><h3>User management</h3><div><select aria-label="Filter users by role" value={roleFilter} onChange={event=>setRoleFilter(event.target.value)}><option value="ALL">All roles</option><option value="STUDENT">Students</option><option value="PROVIDER">Providers</option><option value="ADMIN">Administrators</option></select><button className="publish" type="button" onClick={()=>setShowAddUser(value=>!value)}>{showAddUser?'Close':'Add user +'}</button></div></div>
      {showAddUser&&<form className="admin-create-form" onSubmit={createUser}><label>Full name<input value={newUser.full_name} onChange={event=>setNewUser({...newUser,full_name:event.target.value})} required/></label><label>Email<input type="email" value={newUser.email} onChange={event=>setNewUser({...newUser,email:event.target.value})} required/></label><label>Mobile<input inputMode="numeric" maxLength="10" value={newUser.mobile} onChange={event=>setNewUser({...newUser,mobile:event.target.value})} required/></label><label>Role<select value={newUser.role} onChange={event=>setNewUser({...newUser,role:event.target.value})}><option value="STUDENT">Student</option><option value="PROVIDER">Provider</option></select></label><label>Password<input type="password" minLength="8" value={newUser.password} onChange={event=>setNewUser({...newUser,password:event.target.value})} required/></label><label>Confirm password<input type="password" minLength="8" value={newUser.confirm_password} onChange={event=>setNewUser({...newUser,confirm_password:event.target.value})} required/></label><button className="auth-submit" type="submit" disabled={creatingUser}>{creatingUser?'Creating…':'Create user'}</button></form>}
      <label className="search">⌕ <input placeholder="Search users by name or email…" value={query} onChange={e=>setQuery(e.target.value)}/></label>
      <table><thead><tr><th>NAME</th><th>EMAIL</th><th>ROLE</th><th>STATUS</th><th>JOINED</th><th>ACTION</th></tr></thead><tbody>
        {loading?<tr><td colSpan="6">Loading users…</td></tr>:filteredUsers.length?filteredUsers.map(u=><tr key={u.id}><td>{u.full_name}</td><td>{u.email}</td><td>{u.role}</td><td><span className={`status ${u.provider_status==='PENDING'?'pending':u.is_active?'confirmed':'pending'}`}>{u.provider_status==='PENDING'?'Pending':u.is_active?'Active':'Inactive'}</span></td><td>{u.created_at?new Date(u.created_at).toLocaleDateString():'—'}</td><td>{u.provider_status==='PENDING'?<button className="view-link" type="button" onClick={()=>runAction(u,'approve')}>Review</button>:u.is_active?<button className="view-link" type="button" onClick={()=>runAction(u,'deactivate')}>Deactivate</button>:<button className="view-link" type="button" onClick={()=>runAction(u,'activate')}>Activate</button>}</td></tr>):<tr><td colSpan="6">No users found.</td></tr>}
      </tbody></table>
    </article>
    {!userManagementOnly&&<section className="admin-bottom"><article className="card"><h3>Recent activity</h3>{recentUsers.length?recentUsers.map(user=><p key={user.id}>New account: <strong>{user.full_name}</strong> · {new Date(user.created_at).toLocaleDateString()}</p>):<p>No recent account activity.</p>}<button className="view-link" onClick={()=>navigate('/admin/students')}>Students →</button><button className="view-link" onClick={()=>navigate('/admin/providers')}>Providers →</button></article><article className="card"><h3>The right access. For every role.</h3><p>Students manage their meals. Providers run their kitchens. Only admins manage workspace users.</p><button className="view-link" onClick={()=>navigate('/admin/reports')}>System reports →</button></article></section>}
  </WorkspaceLayout>
}
