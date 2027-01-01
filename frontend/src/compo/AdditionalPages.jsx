import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import api from '../services/api'
import WorkspaceLayout from '../components/WorkspaceLayout'
import { useAuth } from '../context/AuthContext'

const apiError = (error, fallback) => {
  const data = error.response?.data
  if (typeof data?.detail === 'string') return data.detail
  const messages = Object.values(data || {}).flatMap(value => Array.isArray(value) ? value : [value])
  return messages.filter(value => typeof value === 'string').join(' ') || fallback
}

const localDate = () => {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`
}

function useApiList(url, label) {
  const [items,setItems]=useState([])
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')
  useEffect(()=>{
    let active=true
    api.get(url).then(response=>{
      if(active)setItems(response.data.results||response.data)
    }).catch(error=>{
      if(active)setError(apiError(error,`Unable to load ${label}.`))
    }).finally(()=>{
      if(active)setLoading(false)
    })
    return ()=>{active=false}
  },[url,label])
  return {items,setItems,loading,error,setError}
}

function ErrorNotice({error}) {
  return error?<div className="notice" role="alert">{error}</div>:null
}

function LoadingState(){return <div className="card" style={{textAlign:'center'}}>Loading…</div>}
function EmptyState({text='No records found.'}){return <div className="card" style={{textAlign:'center',color:'#82938e'}}>{text}</div>}

export function BrowseProviders(){
  const {items:providers,loading,error}=useApiList('/providers/','providers')
  return <WorkspaceLayout role="STUDENT" title="Browse providers" subtitle="Find a kitchen that fits your everyday routine."><ErrorNotice error={error}/>{loading?<LoadingState/>:providers.length?<div className="plan-grid">{providers.map(p=><article className="plan-card-only" key={p.id}><h3>{p.kitchen_name}</h3><p>{p.description||'Independent tiffin provider'}</p><b>{p.city||'Location not provided'} · Cutoff {p.cutoff_time}</b><Link className="auth-submit" style={{display:'block',textAlign:'center',marginTop:'18px',paddingTop:'12px'}} to={`/student/providers/${p.id}`}>View provider</Link></article>)}</div>:!error&&<EmptyState text="No approved providers are available yet."/>}</WorkspaceLayout>
}

export function ProviderDetails(){
  const {id}=useParams(); const navigate=useNavigate(); const [provider,setProvider]=useState(null); const [plans,setPlans]=useState([]); const [message,setMessage]=useState('')
  const [loading,setLoading]=useState(true); const [error,setError]=useState(''); const [enrolling,setEnrolling]=useState(false)
  useEffect(()=>{
    let active=true
    setLoading(true)
    Promise.all([api.get(`/providers/${id}/`),api.get('/meal-plans/')]).then(([providerResponse,planResponse])=>{
      if(!active)return
      setProvider(providerResponse.data)
      setPlans((planResponse.data.results||planResponse.data).filter(plan=>String(plan.provider)===String(id)))
      setError('')
    }).catch(error=>{if(active)setError(apiError(error,'Unable to load this provider.'))})
      .finally(()=>{if(active)setLoading(false)})
    return ()=>{active=false}
  },[id])
  const enroll=async(plan)=>{
    setMessage('');setError('');setEnrolling(true)
    try{await api.post('/enrollments/',{plan:plan.id,status:'ACTIVE',start_date:localDate(),delivery_address:''});setMessage('Enrollment created successfully.')}
    catch(error){setError(apiError(error,'Unable to create enrollment.'))}
    finally{setEnrolling(false)}
  }
  if(loading)return <WorkspaceLayout role="STUDENT" title="Provider details" subtitle=""><LoadingState/></WorkspaceLayout>
  if(!provider)return <WorkspaceLayout role="STUDENT" title="Provider details" subtitle=""><ErrorNotice error={error||'Provider details are unavailable.'}/><button className="secondary" type="button" onClick={()=>navigate('/student/providers')}>Back to providers</button></WorkspaceLayout>
  return <WorkspaceLayout role="STUDENT" title={provider.kitchen_name} subtitle={provider.city||'Tiffin provider'}><ErrorNotice error={error}/>{message&&<div className="notice" role="status">{message}</div>}{message&&<button className="view-link" onClick={()=>navigate('/student/enrollment')}>View enrollment →</button>}<section className="dashboard-grid"><article className="card"><h3>About this kitchen</h3><p>{provider.description||'No description has been added.'}</p><p><b>Address:</b> {provider.address||'Not provided'}</p><p><b>Meal cutoff:</b> {provider.cutoff_time}</p></article><article className="card plan-card"><h3>Available plans</h3>{plans.length?plans.map(p=><div key={p.id} style={{marginBottom:'10px'}}><strong>{p.name}</strong><p>₹{p.price_per_meal} per meal</p><button type="button" disabled={enrolling} onClick={()=>enroll(p)}>{enrolling?'Enrolling…':'Enroll'}</button></div>):!error&&<EmptyState text="No meal plans available."/>}</article></section><button className="secondary" type="button" onClick={()=>navigate('/student/providers')}>Back to providers</button></WorkspaceLayout>
}

export function MyEnrollment(){
  const {items:enrollments,setItems:setEnrollments,loading,error,setError}=useApiList('/enrollments/','enrollments')
  const cancel=async(id)=>{setError('');try{await api.patch(`/enrollments/${id}/`,{status:'CANCELLED'});setEnrollments(items=>items.map(item=>item.id===id?{...item,status:'CANCELLED'}:item))}catch(error){setError(apiError(error,'Unable to cancel enrollment.'))}}
  return <WorkspaceLayout role="STUDENT" title="My enrollment" subtitle="Manage your active meal plan."><ErrorNotice error={error}/>{loading?<LoadingState/>:<article className="card"><table><thead><tr><th>PLAN</th><th>START</th><th>END</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>{enrollments.length?enrollments.map(e=><tr key={e.id}><td>Plan #{e.plan}</td><td>{e.start_date}</td><td>{e.end_date||'-'}</td><td><span className={`status ${e.status==='ACTIVE'?'confirmed':'pending'}`}>{e.status}</span></td><td>{e.status==='ACTIVE'&&<button className="view-link" onClick={()=>cancel(e.id)}>Cancel</button>}</td></tr>):!error&&<tr><td colSpan="5">No enrollments found.</td></tr>}</tbody></table></article>}</WorkspaceLayout>
}

export function MealHistory(){
  const {items:skips,loading:skipsLoading,error:skipsError}=useApiList('/meal-skips/','meal skips')
  const {items:deliveries,loading:deliveriesLoading,error:deliveriesError}=useApiList('/meal-deliveries/','delivered meals')
  const error=[skipsError,deliveriesError].filter(Boolean).join(' ')
  const sortedSkips=[...skips].sort((a,b)=>b.meal_date.localeCompare(a.meal_date))
  const sortedDeliveries=[...deliveries].sort((a,b)=>b.meal_date.localeCompare(a.meal_date))
  return <WorkspaceLayout role="STUDENT" title="Meal history" subtitle="Review skipped and successfully delivered meals."><ErrorNotice error={error}/><article className="card"><h3>Skipped meals</h3><table><thead><tr><th>DATE</th><th>MEAL</th><th>STATUS</th><th>REQUESTED</th></tr></thead><tbody>{skipsLoading?<tr><td colSpan="4">Loading skipped meals…</td></tr>:sortedSkips.length?sortedSkips.map(s=><tr key={s.id}><td>{s.meal_date}</td><td>{s.meal_type}</td><td><span className="status confirmed">{s.status}</span></td><td>{s.requested_at?.slice(0,16).replace('T',' ')}</td></tr>):!skipsError&&<tr><td colSpan="4">No skipped meals recorded.</td></tr>}</tbody></table></article><article className="card" style={{marginTop:'16px'}}><h3>Successfully delivered meals</h3><table><thead><tr><th>DATE</th><th>MEAL</th><th>DELIVERED AT</th></tr></thead><tbody>{deliveriesLoading?<tr><td colSpan="3">Loading delivered meals…</td></tr>:sortedDeliveries.length?sortedDeliveries.map(delivery=><tr key={delivery.id}><td>{delivery.meal_date}</td><td>{delivery.meal_type}</td><td>{delivery.delivered_at?.slice(0,16).replace('T',' ')}</td></tr>):!deliveriesError&&<tr><td colSpan="3">No delivered meals recorded.</td></tr>}</tbody></table></article></WorkspaceLayout>
}

export function StudentProfile(){
  const {setUser}=useAuth(); const [form,setForm]=useState({full_name:'',email:'',mobile:''}); const [message,setMessage]=useState('')
  const [loading,setLoading]=useState(true); const [error,setError]=useState('')
  useEffect(()=>{let active=true;api.get('/auth/me/').then(response=>{if(active)setForm({full_name:response.data.full_name||'',email:response.data.email||'',mobile:response.data.mobile||''})}).catch(error=>{if(active)setError(apiError(error,'Unable to load your profile.'))}).finally(()=>{if(active)setLoading(false)});return ()=>{active=false}},[])
  const save=async(e)=>{e.preventDefault();setError('');setMessage('');try{const response=await api.patch('/auth/me/',{full_name:form.full_name,mobile:form.mobile});setUser(response.data);sessionStorage.setItem('tiffintrack_user',JSON.stringify(response.data));setMessage('Profile updated successfully.')}catch(error){setError(apiError(error,'Unable to update profile.'))}}
  return <WorkspaceLayout role="STUDENT" title="Profile" subtitle="Manage your account information."><ErrorNotice error={error}/>{message&&<div className="notice" role="status">{message}</div>}{loading?<LoadingState/>:<form className="card" onSubmit={save} style={{maxWidth:'620px'}}><label>Full name<input value={form.full_name} onChange={e=>setForm({...form,full_name:e.target.value})} required/></label><label>Email<input value={form.email} disabled/></label><label>Mobile<input value={form.mobile} maxLength="10" onChange={e=>setForm({...form,mobile:e.target.value})}/></label><button className="auth-submit" type="submit">Save profile</button></form>}</WorkspaceLayout>
}

export function Notifications({role='STUDENT'}){
  const {items,setItems,loading,error,setError}=useApiList('/notifications/','notifications')
  const read=async(id)=>{setError('');try{await api.post(`/notifications/${id}/read/`);setItems(items=>items.map(item=>item.id===id?{...item,is_read:true}:item))}catch(error){setError(apiError(error,'Unable to update notification.'))}}
  return <WorkspaceLayout role={role} title="Notifications" subtitle="Important updates and account activity."><ErrorNotice error={error}/>{loading?<LoadingState/>:items.length?<div>{items.map(n=><article className={`card ${n.is_read?'':'notice'}`} key={n.id} style={{marginBottom:'10px'}}><h3>{n.title}</h3><p>{n.message}</p>{!n.is_read&&<button className="view-link" onClick={()=>read(n.id)}>Mark as read</button>}</article>)}</div>:!error&&<EmptyState text="No notifications yet."/>}</WorkspaceLayout>
}

export function ProviderProfile(){
  const [profile,setProfile]=useState({kitchen_name:'',description:'',address:'',city:'',cutoff_time:'14:00'}); const [message,setMessage]=useState('')
  const [loading,setLoading]=useState(true); const [error,setError]=useState('')
  useEffect(()=>{let active=true;api.get('/providers/').then(response=>{const item=(response.data.results||response.data)[0];if(active&&item)setProfile(item)}).catch(error=>{if(active)setError(apiError(error,'Unable to load provider profile.'))}).finally(()=>{if(active)setLoading(false)});return ()=>{active=false}},[])
  const save=async(e)=>{e.preventDefault();setError('');setMessage('');try{const response=profile.id?await api.patch(`/providers/${profile.id}/`,profile):await api.post('/providers/',profile);setProfile(response.data);setMessage('Provider profile saved successfully.')}catch(error){setError(apiError(error,'Unable to save provider profile.'))}}
  return <WorkspaceLayout role="PROVIDER" title="Provider profile" subtitle="Manage kitchen and service details."><ErrorNotice error={error}/>{message&&<div className="notice" role="status">{message}</div>}{loading?<LoadingState/>:<form className="card" style={{maxWidth:'720px'}} onSubmit={save}><label>Kitchen name<input value={profile.kitchen_name} onChange={e=>setProfile({...profile,kitchen_name:e.target.value})} required/></label><label>Description<textarea value={profile.description||''} onChange={e=>setProfile({...profile,description:e.target.value})}/></label><label>Address<textarea value={profile.address||''} onChange={e=>setProfile({...profile,address:e.target.value})} required/></label><label>City<input value={profile.city||''} onChange={e=>setProfile({...profile,city:e.target.value})} required/></label><label>Meal cutoff<input type="time" value={profile.cutoff_time||'14:00'} onChange={e=>setProfile({...profile,cutoff_time:e.target.value})}/></label><button className="auth-submit" type="submit">Save provider profile</button></form>}</WorkspaceLayout>
}

export function ProviderEnrollments(){
  const {items,loading,error}=useApiList('/enrollments/','student enrollments')
  return <WorkspaceLayout role="PROVIDER" title="Student enrollments" subtitle="View students enrolled with your kitchen."><ErrorNotice error={error}/><article className="card"><table><thead><tr><th>STUDENT</th><th>PLAN</th><th>START</th><th>ADDRESS</th><th>STATUS</th></tr></thead><tbody>{loading?<tr><td colSpan="5">Loading enrollments…</td></tr>:items.length?items.map(e=><tr key={e.id}><td>Student #{e.student}</td><td>Plan #{e.plan}</td><td>{e.start_date}</td><td>{e.delivery_address||'-'}</td><td><span className={`status ${e.status==='ACTIVE'?'confirmed':'pending'}`}>{e.status}</span></td></tr>):!error&&<tr><td colSpan="5">No student enrollments found.</td></tr>}</tbody></table></article></WorkspaceLayout>
}

export function ProviderSkips(){
  const {items,loading,error}=useApiList('/meal-skips/','meal skips')
  return <WorkspaceLayout role="PROVIDER" title="Meal skips" subtitle="Review approved meal skip requests."><ErrorNotice error={error}/><article className="card"><table><thead><tr><th>DATE</th><th>STUDENT</th><th>MEAL</th><th>REASON</th><th>STATUS</th></tr></thead><tbody>{loading?<tr><td colSpan="5">Loading meal skips…</td></tr>:items.length?items.map(s=><tr key={s.id}><td>{s.meal_date}</td><td>Student #{s.student}</td><td>{s.meal_type}</td><td>{s.reason||'-'}</td><td><span className="status confirmed">{s.status}</span></td></tr>):!error&&<tr><td colSpan="5">No meal skips found.</td></tr>}</tbody></table></article></WorkspaceLayout>
}

export function Holidays(){
  const [items,setItems]=useState([]); const [form,setForm]=useState({holiday_date:'',reason:''}); const [message,setMessage]=useState('')
  const [loading,setLoading]=useState(true); const [error,setError]=useState('')
  const load=async()=>{setLoading(true);try{const response=await api.get('/holidays/');setItems(response.data.results||response.data);setError('')}catch(error){setError(apiError(error,'Unable to load holidays.'))}finally{setLoading(false)}}
  useEffect(()=>{load()},[])
  const save=async(e)=>{e.preventDefault();setMessage('');setError('');try{await api.post('/holidays/',form);setForm({holiday_date:'',reason:''});setMessage('Holiday saved.');await load()}catch(error){setError(apiError(error,'Unable to save holiday.'))}}
  const remove=async(id)=>{setError('');try{await api.delete(`/holidays/${id}/`);await load()}catch(error){setError(apiError(error,'Unable to remove holiday.'))}}
  return <WorkspaceLayout role="PROVIDER" title="Holidays" subtitle="Plan kitchen closures and exclusions.">{error&&<div className="notice" role="alert">{error}</div>}<form className="card" onSubmit={save} style={{maxWidth:'620px',marginBottom:'14px'}}>{message&&<div className="notice" role="status">{message}</div>}<label>Holiday date<input type="date" value={form.holiday_date} onChange={e=>setForm({...form,holiday_date:e.target.value})} required/></label><label>Reason<input value={form.reason} onChange={e=>setForm({...form,reason:e.target.value})}/></label><button className="auth-submit" type="submit">Add holiday</button></form><article className="card"><table><thead><tr><th>DATE</th><th>REASON</th><th>ACTION</th></tr></thead><tbody>{loading?<tr><td colSpan="3">Loading holidays…</td></tr>:items.length?items.map(h=><tr key={h.id}><td>{h.holiday_date}</td><td>{h.reason||'-'}</td><td><button className="view-link" onClick={()=>remove(h.id)}>Remove</button></td></tr>):!error&&<tr><td colSpan="3">No holidays found.</td></tr>}</tbody></table></article></WorkspaceLayout>
}

export function DeliveryList(){
  const [serviceDate,setServiceDate]=useState(localDate())
  const [enrollments,setEnrollments]=useState([])
  const [plans,setPlans]=useState([])
  const [deliveries,setDeliveries]=useState([])
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')
  const [message,setMessage]=useState('')
  const [saving,setSaving]=useState('')
  useEffect(()=>{
    let active=true
    setLoading(true)
    Promise.all([
      api.get('/enrollments/'),
      api.get('/meal-plans/'),
      api.get('/meal-deliveries/',{params:{meal_date:serviceDate}}),
    ]).then(([enrollmentResponse,planResponse,deliveryResponse])=>{
      if(!active)return
      setEnrollments(enrollmentResponse.data.results||enrollmentResponse.data)
      setPlans(planResponse.data.results||planResponse.data)
      setDeliveries(deliveryResponse.data.results||deliveryResponse.data)
      setError('')
    }).catch(error=>{if(active)setError(apiError(error,'Unable to load delivery records.'))})
      .finally(()=>{if(active)setLoading(false)})
    return ()=>{active=false}
  },[serviceDate])
  const planById=new Map(plans.map(plan=>[String(plan.id),plan]))
  const serviceEnrollments=enrollments.filter(enrollment=>
    ['ACTIVE','COMPLETED'].includes(enrollment.status)&&enrollment.start_date<=serviceDate&&(!enrollment.end_date||enrollment.end_date>=serviceDate)
  )
  const recordDelivery=async(enrollment,mealType)=>{
    const key=`${enrollment.id}:${mealType}`
    setSaving(key);setError('');setMessage('')
    try{
      const response=await api.post('/meal-deliveries/',{enrollment:enrollment.id,meal_date:serviceDate,meal_type:mealType})
      setDeliveries(current=>[...current,response.data])
      setMessage('Delivery recorded successfully.')
    }catch(error){setError(apiError(error,'Unable to record this delivery.'))}
    finally{setSaving('')}
  }
  return <WorkspaceLayout role="PROVIDER" title="Delivery list" subtitle="Review service-date enrollments and record delivered meals."><ErrorNotice error={error}/>{message&&<div className="notice" role="status">{message}</div>}<article className="card"><label style={{maxWidth:'260px'}}>Service date<input type="date" value={serviceDate} max={localDate()} onChange={event=>setServiceDate(event.target.value)} required/></label><table><thead><tr><th>STUDENT</th><th>PLAN</th><th>ADDRESS</th><th>DELIVERY STATUS</th></tr></thead><tbody>{loading?<tr><td colSpan="4">Loading deliveries…</td></tr>:serviceEnrollments.length?serviceEnrollments.map(enrollment=>{
    const plan=planById.get(String(enrollment.plan))
    const mealTypes=plan?.meal_type==='FULL_DAY'?['LUNCH','DINNER']:plan?.meal_type?[plan.meal_type]:[]
    return <tr key={enrollment.id}><td>Student #{enrollment.student}</td><td>{plan?.name||`Plan #${enrollment.plan}`}</td><td>{enrollment.delivery_address||'No delivery address provided'}</td><td>{mealTypes.length?mealTypes.map(mealType=>{
      const delivered=deliveries.some(item=>String(item.enrollment)===String(enrollment.id)&&item.meal_type===mealType)
      const key=`${enrollment.id}:${mealType}`
      return <button key={mealType} type="button" className={delivered?'secondary':'view-link'} disabled={delivered||saving===key} onClick={()=>recordDelivery(enrollment,mealType)}>{delivered?`${mealType} delivered`:saving===key?'Saving…':`Mark ${mealType} delivered`}</button>
    }):'Meal plan details unavailable'}</td></tr>
  }):!error&&<tr><td colSpan="4">No deliveries scheduled for this date.</td></tr>}</tbody></table></article></WorkspaceLayout>
}

export function ProviderReports(){
  const [summary,setSummary]=useState(null)
  const [loading,setLoading]=useState(true); const [error,setError]=useState('')
  useEffect(()=>{let active=true;api.get('/auth/dashboard/').then(response=>{if(active)setSummary(response.data)}).catch(error=>{if(active)setError(apiError(error,'Unable to load provider reports.'))}).finally(()=>{if(active)setLoading(false)});return ()=>{active=false}},[])
  return <WorkspaceLayout role="PROVIDER" title="Reports" subtitle="Kitchen and billing summary."><ErrorNotice error={error}/><section className="metric-row provider-metrics"><article className="metric"><small>Active students</small><h2>{loading||error?'—':summary?.active_students??0}</h2></article><article className="metric"><small>Meal skip records</small><h2>{loading||error?'—':summary?.meal_skips??0}</h2></article><article className="metric featured"><small>Pending bills</small><h2>{loading||error?'—':summary?.pending_bills??0}</h2></article></section></WorkspaceLayout>
}

export function ProviderPlans(){
  const [plans,setPlans]=useState([])
  const [form,setForm]=useState({name:'',description:'',meal_type:'FULL_DAY',price_per_meal:'',duration:'MONTHLY',is_available:true})
  const [editing,setEditing]=useState(null)
  const [message,setMessage]=useState('')
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')
  const load=async()=>{setLoading(true);try{const response=await api.get('/meal-plans/');setPlans(response.data.results||response.data);setError('')}catch(error){setError(apiError(error,'Unable to load meal plans.'))}finally{setLoading(false)}}
  useEffect(()=>{load()},[])
  const save=async(e)=>{
    e.preventDefault()
    setMessage('')
    try{
      if(editing) await api.patch(`/meal-plans/${editing}/`,form)
      else await api.post('/meal-plans/',form)
      setForm({name:'',description:'',meal_type:'FULL_DAY',price_per_meal:'',duration:'MONTHLY',is_available:true})
      setEditing(null)
      setMessage('Meal plan saved.')
      await load()
    }catch(error){setError(apiError(error,'Unable to save meal plan.'))}
  }
  const edit=(plan)=>{setEditing(plan.id);setForm({name:plan.name,description:plan.description||'',meal_type:plan.meal_type,price_per_meal:plan.price_per_meal,duration:plan.duration,is_available:plan.is_available})}
  const remove=async(id)=>{setError('');try{await api.delete(`/meal-plans/${id}/`);await load()}catch(error){setError(apiError(error,'Unable to remove meal plan.'))}}
  return <WorkspaceLayout role="PROVIDER" title="Manage meal plans" subtitle="Create and maintain your kitchen's available plans.">
    {error&&<div className="notice" role="alert">{error}</div>}{message&&<div className="notice" role="status">{message}</div>}
    <form className="card plan-editor" onSubmit={save}>
      <div className="card-heading"><h3>{editing?'Edit meal plan':'Create a meal plan'}</h3>{editing&&<button type="button" className="view-link" onClick={()=>{setEditing(null);setForm({name:'',description:'',meal_type:'FULL_DAY',price_per_meal:'',duration:'MONTHLY',is_available:true})}}>Cancel edit</button>}</div>
      <div className="date-row"><label>Plan name<input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required/></label><label>Price per meal<input type="number" step="0.01" min="0.01" value={form.price_per_meal} onChange={e=>setForm({...form,price_per_meal:e.target.value})} required/></label></div>
      <div className="date-row"><label>Meal type<select value={form.meal_type} onChange={e=>setForm({...form,meal_type:e.target.value})}><option value="BREAKFAST">Breakfast</option><option value="LUNCH">Lunch</option><option value="DINNER">Dinner</option><option value="FULL_DAY">Full day</option></select></label><label>Duration<select value={form.duration} onChange={e=>setForm({...form,duration:e.target.value})}><option value="DAILY">Daily</option><option value="WEEKLY">Weekly</option><option value="MONTHLY">Monthly</option></select></label></div>
      <label>Description<textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label>
      <label className="inline-check"><input type="checkbox" checked={form.is_available} onChange={e=>setForm({...form,is_available:e.target.checked})}/> Available to students</label>
      <button className="auth-submit" type="submit">{editing?'Update plan':'Create plan'}</button>
    </form>
    <section className="plan-grid" style={{marginTop:'16px'}}>{loading?<div className="card" style={{gridColumn:'1/-1',textAlign:'center'}}>Loading meal plans…</div>:plans.length?plans.map(plan=><article className="plan-card-only" key={plan.id}><div><h3>{plan.name}</h3><span>{plan.is_available?'Available':'Hidden'}</span></div><h2>₹{plan.price_per_meal}</h2><p>{plan.description||'No description'}</p><b>{plan.meal_type} · {plan.duration}</b><div className="plan-actions"><button type="button" onClick={()=>edit(plan)}>Edit</button><button type="button" onClick={()=>remove(plan.id)}>Remove</button></div></article>):!error&&<div className="card" style={{gridColumn:'1/-1',textAlign:'center'}}>No meal plans created yet.</div>}</section>
  </WorkspaceLayout>
}

export function AdminStudents(){
  const {items:users,loading,error}=useApiList('/auth/admin/users/','student records')
  const [query,setQuery]=useState('')
  const visible=users.filter(u=>`${u.full_name} ${u.email}`.toLowerCase().includes(query.toLowerCase()))
  return <WorkspaceLayout role="ADMIN" title="Student management" subtitle="Review registered student accounts."><ErrorNotice error={error}/><article className="card user-management"><label className="search">⌕ <input placeholder="Search students by name or email" value={query} onChange={e=>setQuery(e.target.value)}/></label><table><thead><tr><th>NAME</th><th>EMAIL</th><th>MOBILE</th><th>STATUS</th></tr></thead><tbody>{loading?<tr><td colSpan="4">Loading student records…</td></tr>:visible.length?visible.map(user=><tr key={user.id}><td>{user.full_name}</td><td>{user.email}</td><td>{user.mobile}</td><td>{user.is_active?'Active':'Inactive'}</td></tr>):!error&&<tr><td colSpan="4">No students found.</td></tr>}</tbody></table></article></WorkspaceLayout>
}

export function AdminReports(){
  const [summary,setSummary]=useState(null); const [users,setUsers]=useState([])
  const [loading,setLoading]=useState(true); const [error,setError]=useState('')
  useEffect(()=>{let active=true;Promise.all([api.get('/auth/dashboard/'),api.get('/auth/admin/users/')]).then(([summaryResponse,userResponse])=>{if(!active)return;setSummary(summaryResponse.data);setUsers(userResponse.data.results||userResponse.data)}).catch(error=>{if(active)setError(apiError(error,'Unable to load system reports.'))}).finally(()=>{if(active)setLoading(false)});return ()=>{active=false}},[])
  const approved=users.filter(u=>u.role==='PROVIDER'&&u.provider_status==='APPROVED').length
  const pending=users.filter(u=>u.role==='PROVIDER'&&u.provider_status==='PENDING').length
  return <WorkspaceLayout role="ADMIN" title="System reports" subtitle="Current user and provider registration totals."><ErrorNotice error={error}/><section className="metric-row admin-metrics"><article className="metric featured"><small>Total users</small><h2>{loading||error?'—':summary?.total_users??0}</h2></article><article className="metric"><small>Students</small><h2>{loading||error?'—':summary?.students??0}</h2></article><article className="metric"><small>Approved providers</small><h2>{loading||error?'—':approved}</h2></article><article className="metric"><small>Pending providers</small><h2>{loading||error?'—':pending}</h2></article></section><article className="card"><h3>Report data</h3><p>Totals are read from the current admin dashboard and user list APIs.</p></article></WorkspaceLayout>
}

export function AdminProviders(){
  const {items:users,setItems,setError,loading,error}=useApiList('/auth/admin/users/','provider records')
  const [message,setMessage]=useState('')
  const items=users.filter(user=>user.role==='PROVIDER')
  const action=async(user,actionName)=>{setError('');try{const response=await api.post(`/auth/admin/users/${user.id}/action/`,{action:actionName});setItems(current=>current.map(item=>item.id===user.id?response.data:item));setMessage(`Provider ${actionName} successfully.`)}catch(error){setError(apiError(error,'Unable to update provider.'))}}
  return <WorkspaceLayout role="ADMIN" title="Provider management" subtitle="Approve, reject or deactivate provider accounts.">{error&&<ErrorNotice error={error} />}{message&&<div className="notice" role="status">{message}</div>}<article className="card"><table><thead><tr><th>KITCHEN</th><th>EMAIL</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>{loading?<tr><td colSpan="4">Loading providers…</td></tr>:items.length?items.map(p=><tr key={p.id}><td>{p.full_name}</td><td>{p.email}</td><td><span className={`status ${p.provider_status==='APPROVED'?'confirmed':'pending'}`}>{p.provider_status}</span></td><td><button className="view-link" onClick={()=>action(p,p.provider_status==='APPROVED'?'reject':'approve')}>{p.provider_status==='APPROVED'?'Reject':'Approve'}</button><button className="view-link" onClick={()=>action(p,p.is_active?'deactivate':'activate')}>{p.is_active?'Deactivate':'Activate'}</button></td></tr>):!error&&<tr><td colSpan="4">No providers found.</td></tr>}</tbody></table></article></WorkspaceLayout>
}
