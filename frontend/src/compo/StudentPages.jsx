import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import WorkspaceLayout from '../components/WorkspaceLayout'
import { useAuth } from '../context/AuthContext'

const localDate = () => {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`
}

const currentWeek = () => {
  const start = new Date()
  start.setHours(0,0,0,0)
  start.setDate(start.getDate()-((start.getDay()+6)%7))
  const end = new Date(start)
  end.setDate(end.getDate()+6)
  const format = date => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`
  return {from:format(start),to:format(end)}
}

const apiError = (error, fallback) => {
  const data = error.response?.data
  if (typeof data?.detail === 'string') return data.detail
  const messages = Object.values(data || {}).flatMap(value => Array.isArray(value) ? value : [value])
  return messages.filter(value => typeof value === 'string').join(' ') || fallback
}

export function StudentDashboard() {
  const navigate=useNavigate()
  const {user}=useAuth()
  const [summary,setSummary]=useState(null)
  const [bill,setBill]=useState(null)
  const [enrollment,setEnrollment]=useState(null)
  const [activePlan,setActivePlan]=useState(null)
  const [menus,setMenus]=useState([])
  const [skips,setSkips]=useState([])
  const [holidays,setHolidays]=useState([])
  const [deliveredMeals,setDeliveredMeals]=useState(0)
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')
  useEffect(()=>{
    let active=true
    const load=async()=>{
      setLoading(true)
      try{
        const today=localDate()
        const [summaryResponse,billResponse,enrollmentResponse,menuResponse,skipResponse,holidayResponse,deliveryResponse]=await Promise.all([
          api.get('/auth/dashboard/'),api.get('/bills/'),api.get('/enrollments/'),
          api.get('/menus/',{params:{meal_date:today}}),api.get('/meal-skips/'),api.get('/holidays/'),
          api.get('/meal-deliveries/',{params:{month:today.slice(0,7)}}),
        ])
        const current=(enrollmentResponse.data.results||enrollmentResponse.data).find(item=>item.status==='ACTIVE'&&item.start_date<=today&&(!item.end_date||item.end_date>=today))
        let currentPlan=null
        if(current){
          const plansResponse=await api.get('/meal-plans/')
          currentPlan=(plansResponse.data.results||plansResponse.data).find(item=>item.id===current.plan)||null
        }
        if(!active)return
        setSummary(summaryResponse.data)
        const bills=billResponse.data.results||billResponse.data
        setBill(bills[0]||null)
        setEnrollment(current||null)
        setActivePlan(currentPlan)
        setMenus(menuResponse.data.results||menuResponse.data)
        setSkips(skipResponse.data.results||skipResponse.data)
        setHolidays(holidayResponse.data.results||holidayResponse.data)
        setDeliveredMeals(deliveryResponse.data.count??(deliveryResponse.data.results||deliveryResponse.data).length)
        setError('')
      }catch(error){if(active)setError(apiError(error,'Unable to load your dashboard.'))}
      finally{if(active)setLoading(false)}
    }
    load()
    return ()=>{active=false}
  },[])
  const today=localDate()
  const upcomingSkips=skips.filter(item=>item.meal_date>=today).sort((a,b)=>a.meal_date.localeCompare(b.meal_date))
  const upcomingHolidays=holidays.filter(item=>item.holiday_date>=today).sort((a,b)=>a.holiday_date.localeCompare(b.holiday_date))
  return <WorkspaceLayout role="STUDENT" title={`Good afternoon, ${user?.full_name||'Student'}`} subtitle="A little less planning. A lot more peace of mind.">
    {error&&<div className="notice" role="alert">{error}</div>}
    <section className="metric-row"><article className="metric featured"><small>Active meal plan</small><h2>{loading?'—':activePlan?.name||'No active plan'}</h2><p>{enrollment?`${activePlan?.meal_type||'Meal plan'} · ₹${activePlan?.price_per_meal||'—'} / meal`:'Choose a provider and plan'}</p></article><article className="metric"><small>Meals consumed</small><h2>{loading?'—':`${deliveredMeals} meals`}</h2><p>Successfully delivered this month</p></article><article className="metric"><small>Meals skipped</small><h2>{loading?'—':`${summary?.skipped_meals ?? bill?.skipped_meals ?? 0} meals`}</h2><p>Backend skip records</p></article><article className="metric"><small>Pending bill</small><h2>{loading?'—':`₹${bill ? Math.max(Number(bill.total_amount)-Number(bill.paid_amount),0) : 0}`}</h2><p>{bill?.month ? `${bill.month} bill` : 'No bill generated'}</p></article></section>
    <section className="dashboard-grid"><div className="card today-menu"><div className="card-heading"><h3>Today's menu</h3></div><div className="menu-cards">{menus.length?menus.map(menu=><article key={menu.id}><small>{menu.meal_type}</small><strong>{menu.description}</strong><p>{menu.notes||'-'}</p><b>{menu.is_available?'Available':'Unavailable'}</b></article>):<article><p>No menu published for today.</p></article>}</div><div className="card-link"><button type="button" onClick={()=>navigate('/student/plans')}>View weekly menu →</button></div></div><article className="card plan-card"><h3>Make your plan work for you.</h3><p>Review skips before cutoff and keep track of your monthly bill.</p><button type="button" onClick={()=>navigate('/student/skips')}>Manage meal skips →</button><button className="light" type="button" onClick={()=>navigate('/student/billing')}>View my bill</button></article></section>
    <section className="bottom-grid"><article className="card"><div className="card-heading"><h3>Coming up next</h3><button className="view-link" onClick={()=>navigate('/student/history')}>Meal history →</button></div><table><thead><tr><th>DATE</th><th>MEAL</th><th>STATUS</th></tr></thead><tbody>{loading?<tr><td colSpan="3">Loading upcoming meals…</td></tr>:upcomingSkips.length?upcomingSkips.map(skip=><tr key={skip.id}><td>{skip.meal_date}</td><td>{skip.meal_type}</td><td><span className="status skipped">{skip.status}</span></td></tr>):upcomingHolidays.length?upcomingHolidays.map(h=><tr key={h.id}><td>{h.holiday_date}</td><td>Both meals</td><td><span className="status holiday">Holiday</span></td></tr>):<tr><td colSpan="3">No upcoming skips or holidays.</td></tr>}</tbody></table></article><article className="card kitchen-card"><h3>Your kitchen</h3>{upcomingHolidays.length?<>{upcomingHolidays.map(h=><div key={h.id}>Kitchen holiday <b>{h.holiday_date}</b></div>)}</>:<p>No upcoming kitchen holidays.</p>}<button className="view-link" onClick={()=>navigate('/student/enrollment')}>View enrollment →</button></article></section>
  </WorkspaceLayout>
}

export function MealPlans() {
  const navigate=useNavigate()
  const [plans,setPlans]=useState([])
  const [menus,setMenus]=useState([])
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')
  const [week]=useState(currentWeek)
  useEffect(()=>{
    let active=true
    Promise.all([
      api.get('/meal-plans/'),
      api.get('/menus/',{params:{from_date:week.from,to_date:week.to}}),
    ]).then(([planResponse,menuResponse])=>{
      if(!active)return
      setPlans(planResponse.data.results||planResponse.data)
      setMenus(menuResponse.data.results||menuResponse.data)
      setError('')
    }).catch(error=>{if(active)setError(apiError(error,'Unable to load meal plans and menus.'))})
      .finally(()=>{if(active)setLoading(false)})
    return ()=>{active=false}
  },[week.from,week.to])
  return <WorkspaceLayout role="STUDENT" title="Meal plans & menu" subtitle="Your everyday meals, planned around your routine.">
    {error&&<div className="notice" role="alert">{error}</div>}
    <section className="plan-grid">
      {loading?<article className="plan-card-only" style={{gridColumn:'1/-1',textAlign:'center'}}>Loading available meal plans…</article>:plans.length ? plans.map(plan=><article key={plan.id} className="plan-card-only"><div><h3>{plan.name}</h3><span>{plan.duration}</span></div><h2>₹{plan.price_per_meal}</h2><p>{plan.description}</p><b>{plan.meal_type} · ₹{plan.price_per_meal} per meal</b><button type="button" onClick={()=>navigate('/student/providers')}>Find provider</button></article>) : <article className="plan-card-only" style={{gridColumn:'1/-1',textAlign:'center'}}>No meal plans available.</article>}
    </section>
    <small className="plan-note">Final bills reflect published meal records, approved skips and kitchen holidays.</small>
    <article className="card weekly-menu"><div className="card-heading"><div><h3>A week of home-style goodness</h3><small>{week.from} – {week.to}</small></div></div><table><thead><tr><th>DATE</th><th>MEAL</th><th>MENU</th><th>NOTES</th></tr></thead><tbody>{loading?<tr><td colSpan="4">Loading this week’s menu…</td></tr>:menus.length?menus.map(menu=><tr key={menu.id}><td>{menu.meal_date}</td><td>{menu.meal_type}</td><td>{menu.description}</td><td>{menu.notes||'-'}</td></tr>):<tr><td colSpan="4">No published menus for this week.</td></tr>}</tbody></table></article>
  </WorkspaceLayout>
}

export function MealSkips() {
  const today=localDate()
  const [from,setFrom]=useState(today); const [to,setTo]=useState(today); const [meal,setMeal]=useState('Both meals')
  const [providers,setProviders]=useState([]); const [history,setHistory]=useState([]); const [holidays,setHolidays]=useState([]); const [message,setMessage]=useState('')
  const [selectedProvider,setSelectedProvider]=useState('')
  const [loading,setLoading]=useState(true); const [error,setError]=useState('')
  useEffect(()=>{
    let active=true
    const load=async()=>{
      setLoading(true)
      try{
        const [providerResponse,enrollmentResponse,planResponse,skipResponse,holidayResponse]=await Promise.all([
          api.get('/providers/'),api.get('/enrollments/'),api.get('/meal-plans/'),api.get('/meal-skips/'),api.get('/holidays/'),
        ])
        const enrollments=enrollmentResponse.data.results||enrollmentResponse.data
        const plans=planResponse.data.results||planResponse.data
        const activePlanIds=enrollments.filter(item=>item.status==='ACTIVE'&&item.start_date<=today&&(!item.end_date||item.end_date>=today)).map(item=>String(item.plan))
        const providerIds=plans.filter(plan=>activePlanIds.includes(String(plan.id))).map(plan=>String(plan.provider))
        const eligibleProviders=(providerResponse.data.results||providerResponse.data).filter(provider=>providerIds.includes(String(provider.id)))
        if(!active)return
        setProviders(eligibleProviders)
        setSelectedProvider(current=>eligibleProviders.some(provider=>String(provider.id)===current)?current:String(eligibleProviders[0]?.id||''))
        setHistory(skipResponse.data.results||skipResponse.data)
        setHolidays(holidayResponse.data.results||holidayResponse.data)
        setError('')
      }catch(error){if(active)setError(apiError(error,'Unable to load meal skip information.'))}
      finally{if(active)setLoading(false)}
    }
    load()
    return ()=>{active=false}
  },[today])
  const confirmSkip=async()=>{
    if(!selectedProvider){setMessage('Choose an approved provider first.');return}
    if(!from||!to||to<from){setMessage('Enter a valid skip date range.');return}
    const dates=[]
    const cursor=new Date(`${from}T00:00:00`)
    const end=new Date(`${to}T00:00:00`)
    for(;cursor<=end;cursor.setDate(cursor.getDate()+1))dates.push(`${cursor.getFullYear()}-${String(cursor.getMonth()+1).padStart(2,'0')}-${String(cursor.getDate()).padStart(2,'0')}`)
    let created=0
    try{
      for(const date of dates){
        await api.post('/meal-skips/',{provider:Number(selectedProvider),meal_date:date,meal_type:meal==='Both meals'?'FULL_DAY':meal.toUpperCase(),reason:'Scheduled from TiffinTrack'})
        created+=1
      }
    }catch(error){setMessage(`${created} of ${dates.length} skip record(s) saved. ${apiError(error,'Unable to save the remaining dates.')}`);return}
    try{
      const response=await api.get('/meal-skips/')
      setHistory(response.data.results||response.data)
      setMessage(`${dates.length} meal skip record(s) confirmed.`)
    }catch(error){setMessage(`${created} skip record(s) saved, but history could not refresh. ${apiError(error,'Try reloading the page.')}`)}
  }
  const calendarDate=new Date(`${from.slice(0,7)}-01T00:00:00`)
  const monthLabel=calendarDate.toLocaleDateString(undefined,{month:'long',year:'numeric'})
  const firstDay=(calendarDate.getDay()+6)%7
  const daysInMonth=new Date(calendarDate.getFullYear(),calendarDate.getMonth()+1,0).getDate()
  const skippedDates=new Set(history.map(item=>item.meal_date))
  const holidayDates=new Set(holidays.map(item=>item.holiday_date))
  const monthHistory=history.filter(item=>item.meal_date?.startsWith(from.slice(0,7)))
  const selectedProviderInfo=providers.find(provider=>String(provider.id)===selectedProvider)
  const calendarCells=[...Array(firstDay).fill(null),...Array.from({length:daysInMonth},(_,index)=>index+1)]
  return <WorkspaceLayout role="STUDENT" title="Meal skips" subtitle="Plans changed? Let your kitchen know in advance.">
    {error&&<div className="notice" role="alert">{error}</div>}
    <div className="notice">Plan ahead, waste less. <span>{selectedProviderInfo?.cutoff_time?`Submit requests before ${selectedProviderInfo.cutoff_time} for this provider.`:'Select an active provider to view its skip cutoff.'} Late requests may remain billable.</span></div>
    <section className="skip-grid">
      <article className="card">
        <h3>Schedule a meal skip</h3>
        <small>Choose the provider enrolled with your meal plan.</small>
        <label>Provider<select value={selectedProvider} onChange={event=>setSelectedProvider(event.target.value)} disabled={loading}><option value="">Select provider</option>{providers.map(provider=><option key={provider.id} value={provider.id}>{provider.kitchen_name}</option>)}</select></label>
        {!loading&&!providers.length&&<p>No active meal-plan enrollment is available for skip requests.</p>}
        <div className="date-row">
          <label>From date<input type="date" min={today} value={from} onChange={event=>setFrom(event.target.value)}/></label>
          <label>To date<input type="date" min={from||today} value={to} onChange={event=>setTo(event.target.value)}/></label>
        </div>
        <label>Which meals?</label>
        <div className="meal-toggle">{['Lunch','Dinner','Both meals'].map(value=><button key={value} type="button" onClick={()=>setMeal(value)} className={meal===value?'selected':''}>{value}</button>)}</div>
        <button className="primary-wide" onClick={confirmSkip} disabled={loading||!providers.length}>Confirm skip</button>
        {message&&<p className="save-note" role="status">{message}</p>}
      </article>
      <article className="card calendar">
        <h3>{monthLabel}</h3>
        <div className="calendar-grid"><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span>{calendarCells.map((day,index)=>{if(!day)return <span key={`blank-${index}`}/>;const key=`${from.slice(0,7)}-${String(day).padStart(2,'0')}`;return <button key={key} type="button" aria-label={`${key}${skippedDates.has(key)?', skipped':holidayDates.has(key)?', kitchen holiday':''}`} className={skippedDates.has(key)?'skip':holidayDates.has(key)?'kitchen':''} disabled={key<today} onClick={()=>{setFrom(key);setTo(key)}}>{day}</button>})}</div>
        <div className="legend"><span>● Skipped</span><span>● Kitchen holiday</span></div>
      </article>
    </section>
    <article className="card skip-history">
      <h3>Your skip history <b>{monthLabel}⌄</b></h3>
      <table><thead><tr><th>DATE</th><th>MEALS</th><th>REQUESTED ON</th><th>BILL IMPACT</th><th>STATUS</th></tr></thead><tbody>{loading?<tr><td colSpan="5">Loading skip history…</td></tr>:monthHistory.length?monthHistory.map(skip=><tr key={skip.id}><td>{skip.meal_date}</td><td>{skip.meal_type}</td><td>{skip.requested_at?.slice(0,16).replace('T',' ')}</td><td>Calculated at billing</td><td><span className="status confirmed">{skip.status}</span></td></tr>):<tr><td colSpan="5">No skip history found for this month.</td></tr>}</tbody></table>
    </article>
  </WorkspaceLayout>
}

export function Billing() {
  const [bills,setBills]=useState([])
  const [selectedBill,setSelectedBill]=useState('')
  const [payments,setPayments]=useState([])
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')
  useEffect(()=>{
    let active=true
    Promise.all([api.get('/bills/'),api.get('/payments/')]).then(([billResponse,paymentResponse])=>{
      if(!active)return
      const items=billResponse.data.results||billResponse.data
      setBills(items)
      setSelectedBill(current=>items.some(item=>String(item.id)===current)?current:String(items[0]?.id||''))
      setPayments(paymentResponse.data.results||paymentResponse.data)
      setError('')
    }).catch(error=>{if(active)setError(apiError(error,'Unable to load billing information.'))})
      .finally(()=>{if(active)setLoading(false)})
    return ()=>{active=false}
  },[])
  const bill=bills.find(item=>String(item.id)===selectedBill)||null
  const pending=bill ? Math.max(Number(bill.total_amount)-Number(bill.paid_amount),0) : 0
  return <WorkspaceLayout role="STUDENT" title="Your monthly bill" subtitle="Every meal accounted for. No exit-of-month surprises.">
    {error&&<div className="notice" role="alert">{error}</div>}
    {!loading&&!bill&&<div className="notice">No monthly bill has been generated yet.</div>}
    <article className="card statement-heading"><h3>Monthly statement</h3><select aria-label="Select monthly statement" value={selectedBill} onChange={event=>setSelectedBill(event.target.value)} disabled={loading||!bills.length}>{bills.map(item=><option key={item.id} value={item.id}>{item.month}</option>)}{!bills.length&&<option value="">No bill</option>}</select></article>
    <section className="billing-grid">
      <article className="card bill-card"><div className="bill-title"><div><h3>{bill?.month||'No bill'}</h3><small>Monthly statement</small></div><span className={`status ${bill?.status==='PAID'?'paid':bill?.status==='PARTIAL'?'preparing':'pending'}`}>{loading?'Loading':bill?.status==='PAID'?'Paid':bill?.status==='PARTIAL'?'Part-paid':bill?'Pending':'No bill'}</span></div><div className="bill-lines"><p><span>Scheduled meals</span><b>{loading?'—':`${bill?.scheduled_meals??0} meals`}</b></p><p><span>Kitchen holidays</span><b>{loading?'—':`- ${bill?.holiday_meals??0} meals`}</b></p><p><span>Approved skips</span><b>{loading?'—':`- ${bill?.skipped_meals??0} meals`}</b></p><p className="highlight"><span>Meals taken</span><b>{loading?'—':`${bill?.payable_meals??0} meals`}</b></p><p className="total"><span>Total meal charges</span><b>{loading?'—':`₹${bill?.total_amount??0}`}</b></p></div></article>
      <article className="card balance-card"><small>PENDING BALANCE</small><h2>{loading?'—':`₹${pending}`}</h2><hr/><div><span>Total bill</span><b>{loading?'—':`₹${bill?.total_amount??0}`}</b></div><div><span>Amount paid</span><b>{loading?'—':`- ₹${bill?.paid_amount??0}`}</b></div></article>
    </section>
    <article className="card payment-history"><h3>Payment history <small>Ledger from backend records</small></h3><table><thead><tr><th>DATE</th><th>REFERENCE</th><th>METHOD</th><th>AMOUNT</th><th>STATUS</th></tr></thead><tbody>{loading?<tr><td colSpan="5">Loading payment history…</td></tr>:payments.length?payments.map(payment=><tr key={payment.id}><td>{payment.payment_date}</td><td>{payment.reference||`PAY-${payment.id}`}</td><td>{payment.method}</td><td>₹{payment.amount}</td><td><span className="status paid">Paid</span></td></tr>):<tr><td colSpan="5">No payment records found.</td></tr>}</tbody></table></article>
  </WorkspaceLayout>
}
