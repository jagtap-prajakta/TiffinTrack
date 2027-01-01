import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import WorkspaceLayout from '../components/WorkspaceLayout'

const localDate = () => {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`
}

const errorMessage = (error, fallback) => {
  const data = error.response?.data
  if (typeof data?.detail === 'string') return data.detail
  const messages = Object.values(data || {}).flatMap(value => Array.isArray(value) ? value : [value])
  return messages.filter(value => typeof value === 'string').join(' ') || fallback
}

export function ProviderDashboard() {
  const [summary,setSummary]=useState(null)
  const [menus,setMenus]=useState([])
  const [holidays,setHolidays]=useState([])
  const [error,setError]=useState('')
  const [serviceDate]=useState(localDate)
  const navigate=useNavigate()
  useEffect(()=>{
    let active=true
    Promise.all([
      api.get('/auth/dashboard/',{params:{date:serviceDate}}),
      api.get('/menus/',{params:{meal_date:serviceDate}}),
      api.get('/holidays/'),
    ]).then(([summaryResponse,menuResponse,holidayResponse])=>{
      if(!active)return
      setSummary(summaryResponse.data)
      setMenus(menuResponse.data.results||menuResponse.data)
      setHolidays(holidayResponse.data.results||holidayResponse.data)
      setError('')
    }).catch(error=>{if(active)setError(errorMessage(error,'Unable to load today’s kitchen summary.'))})
    return ()=>{active=false}
  },[serviceDate])
  const lunch=menus.find(m=>m.meal_type==='LUNCH')
  const dinner=menus.find(m=>m.meal_type==='DINNER')
  const mealCounts=summary?.meal_prep_counts
  return <WorkspaceLayout role="PROVIDER" title="Your kitchen, at a glance" subtitle="Everything you need for a well-planned meal service.">
    {error&&<div className="notice" role="alert">{error}</div>}
    <section className="metric-row provider-metrics"><article className="metric featured"><small>Meals to prepare</small><h2>{mealCounts?.total ?? '—'}</h2><p>{summary?.service_date||'Today'}</p></article><article className="metric"><small>Enrolled students</small><h2>{summary?.active_students ?? '—'}</h2><p>Active on this service date</p></article><article className="metric"><small>Meal skip records</small><h2>{summary?.meal_skips ?? '—'}</h2><p>Backend skip records</p></article><article className="metric"><small>Pending collections</small><h2>{summary?.pending_bills ?? '—'}</h2><p>Pending monthly statements</p></article></section>
    <section className="provider-grid"><article className="card kitchen-plan"><div className="card-heading"><h3>Today's kitchen plan</h3></div>{lunch&&<div className="meal-row"><div><strong>Lunch</strong><p>{lunch.description}</p></div><span className={`status ${lunch.is_available?'ready':'pending'}`}>{lunch.is_available?'Available':'Unavailable'}</span></div>}{dinner&&<div className="meal-row"><div><strong>Dinner</strong><p>{dinner.description}</p></div><span className={`status ${dinner.is_available?'ready':'pending'}`}>{dinner.is_available?'Available':'Unavailable'}</span></div>}{!lunch&&!dinner&&<p>No menu published for {serviceDate}.</p>}</article><article className="card next-card"><h3>A smoother service starts here.</h3><p>Update your menu and review skips before you start preparing.</p><button onClick={()=>navigate('/provider/meals')}>Manage today's meals →</button><button className="light" onClick={()=>navigate('/provider/billing')}>Review student bills</button><button className="view-link" onClick={()=>navigate('/provider/enrollments')}>Student enrollments →</button><button className="view-link" onClick={()=>navigate('/provider/skips')}>Meal skips →</button></article></section>
    <section className="provider-bottom"><article className="card"><div className="card-heading"><h3>Published menus</h3></div>{menus.length?menus.map(menu=><p key={menu.id}>{menu.meal_date} · {menu.meal_type}: {menu.description}</p>):<p>No published menus.</p>}<button className="view-link" onClick={()=>navigate('/provider/plans')}>Manage meal plans →</button><button className="view-link" onClick={()=>navigate('/provider/reports')}>View reports →</button></article><article className="card keep-mind"><h3>Keep in mind</h3>{holidays.length?holidays.map(h=><p key={h.id}>{h.holiday_date} · {h.reason||'Kitchen holiday'}</p>):<p>No kitchen holidays recorded.</p>}<button className="view-link" onClick={()=>navigate('/provider/holidays')}>Manage holidays →</button><button className="view-link" onClick={()=>navigate('/provider/delivery')}>Delivery list →</button></article></section>  </WorkspaceLayout>
}

export function ProviderMeals() {
  const [serviceDate,setServiceDate]=useState(localDate)
  const [lunchAvailable,setLunchAvailable]=useState(true)
  const [dinnerAvailable,setDinnerAvailable]=useState(true)
  const [lunchText,setLunchText]=useState('')
  const [dinnerText,setDinnerText]=useState('')
  const [menus,setMenus]=useState([])
  const [skips,setSkips]=useState([])
  const [message,setMessage]=useState('')
  const [summary,setSummary]=useState(null)
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')

  useEffect(()=>{
    let active=true
    setLoading(true)
    Promise.all([
      api.get('/menus/',{params:{meal_date:serviceDate}}),
      api.get('/meal-skips/',{params:{meal_date:serviceDate}}),
      api.get('/auth/dashboard/',{params:{date:serviceDate}}),
    ]).then(([menuResponse,skipResponse,summaryResponse])=>{
      if(!active)return
      const items=menuResponse.data.results||menuResponse.data
      const lunchMenu=items.find(item=>item.meal_type==='LUNCH')
      const dinnerMenu=items.find(item=>item.meal_type==='DINNER')
      setMenus(items)
      setLunchText(lunchMenu?.description||'')
      setDinnerText(dinnerMenu?.description||'')
      setLunchAvailable(lunchMenu?.is_available??true)
      setDinnerAvailable(dinnerMenu?.is_available??true)
      setSkips(skipResponse.data.results||skipResponse.data)
      setSummary(summaryResponse.data)
      setError('')
    }).catch(error=>{if(active)setError(errorMessage(error,'Unable to load service data.'))})
      .finally(()=>{if(active)setLoading(false)})
    return ()=>{active=false}
  },[serviceDate])

  const saveMenus=async()=>{
    setMessage('')
    if(!lunchText.trim()||!dinnerText.trim()){
      setMessage('Enter both lunch and dinner menus before publishing.')
      return
    }
    try{
      for(const [mealType,text,isAvailable] of [['LUNCH',lunchText,lunchAvailable],['DINNER',dinnerText,dinnerAvailable]]){
        const existing=menus.find(item=>item.meal_type===mealType)
        const payload={meal_date:serviceDate,meal_type:mealType,description:text.trim(),is_available:isAvailable}
        if(existing) await api.patch(`/menus/${existing.id}/`,payload)
        else await api.post('/menus/',payload)
      }
      const [menuResponse,skipResponse,summaryResponse]=await Promise.all([
        api.get('/menus/',{params:{meal_date:serviceDate}}),
        api.get('/meal-skips/',{params:{meal_date:serviceDate}}),
        api.get('/auth/dashboard/',{params:{date:serviceDate}}),
      ])
      setMenus(menuResponse.data.results||menuResponse.data)
      setSkips(skipResponse.data.results||skipResponse.data)
      setSummary(summaryResponse.data)
      setMessage('Menu saved successfully.')
    }catch(error){
      setMessage(errorMessage(error,'Unable to save the menu.'))
    }
  }

  return <WorkspaceLayout role="PROVIDER" title="Meal management" subtitle="Keep your menu fresh and your preparation on track.">
    <div className="meal-toolbar"><label>Service date <input type="date" value={serviceDate} onChange={event=>setServiceDate(event.target.value)}/></label><span>{serviceDate}</span><button onClick={saveMenus} disabled={loading}>Save & publish</button></div>
    {(error||message)&&<div className="notice" role="alert">{error||message}</div>}
    <section className="provider-meals-grid">
      <article className="card"><div className="card-heading"><h3>What's cooking today?</h3><span className={`status ${menus.some(menu=>menu.is_available)?'ready':'pending'}`}>{menus.some(menu=>menu.is_available)?'Published':'Unavailable'}</span></div><small>Updates are visible to all enrolled students.</small>
        {loading?<p>Loading menu…</p>:<><label>Lunch menu</label><input className="menu-input" value={lunchText} onChange={e=>setLunchText(e.target.value)} required/><label>Dinner menu</label><input className="menu-input" value={dinnerText} onChange={e=>setDinnerText(e.target.value)} required/>
        <div className="availability"><label>Lunch available <button type="button" className="toggle" role="switch" aria-label="Lunch availability" aria-checked={lunchAvailable} onClick={()=>setLunchAvailable(value=>!value)}><span className={lunchAvailable?'on':''}>{lunchAvailable?'On':'Off'}</span></button></label><label>Dinner available <button type="button" className="toggle" role="switch" aria-label="Dinner availability" aria-checked={dinnerAvailable} onClick={()=>setDinnerAvailable(value=>!value)}><span className={dinnerAvailable?'on':''}>{dinnerAvailable?'On':'Off'}</span></button></label></div></>}
      </article>
      <article className="card confidence"><h3>Prepare with confidence.</h3><small>FINAL COUNTS · {summary?.service_date||serviceDate}</small><div><span>LUNCH</span><span>DINNER</span><strong>{summary?.meal_prep_counts?.lunch??'—'}</strong><strong>{summary?.meal_prep_counts?.dinner??'—'}</strong></div><hr/><p>Skipped <b>- {summary?.meal_prep_counts?.lunch_skipped??'—'}</b><b>- {summary?.meal_prep_counts?.dinner_skipped??'—'}</b></p><p className="total">Final count <b>{summary?.meal_prep_counts?.lunch??'—'}</b><b>{summary?.meal_prep_counts?.dinner??'—'}</b></p><footer>{menus.length} menu(s) for this date</footer></article>
    </section>
    <article className="card skips-table"><h3>Approved skips · {serviceDate} <small>{skips.length} backend record(s)</small></h3><table><thead><tr><th>STUDENT</th><th>MEAL</th><th>REQUESTED</th><th>REASON</th><th>STATUS</th></tr></thead><tbody>{loading?<tr><td colSpan="5">Loading skip records…</td></tr>:skips.length?skips.map(skip=><tr key={skip.id}><td>Student #{skip.student}</td><td>{skip.meal_type}</td><td>{skip.requested_at?.replace('T',' ').slice(0,16)}</td><td>{skip.reason||'-'}</td><td><span className="status confirmed">{skip.status}</span></td></tr>):<tr><td colSpan="5">No meal skip records found for this date.</td></tr>}</tbody></table></article>
  </WorkspaceLayout>
}

export function ProviderBilling() {
  const paymentForm=useRef(null)
  const [bills,setBills]=useState([])
  const [payments,setPayments]=useState([])
  const [enrollments,setEnrollments]=useState([])
  const [selectedBill,setSelectedBill]=useState('')
  const [billForm,setBillForm]=useState({student:'',month:localDate().slice(0,7)})
  const [amount,setAmount]=useState('')
  const [method,setMethod]=useState('UPI')
  const [reference,setReference]=useState('')
  const [message,setMessage]=useState('')
  const [error,setError]=useState('')
  const [loading,setLoading]=useState(true)
  const [showPaymentForm,setShowPaymentForm]=useState(false)
  const [showBillForm,setShowBillForm]=useState(false)
  const [generatingBill,setGeneratingBill]=useState(false)
  const [query,setQuery]=useState('')
  const [monthFilter,setMonthFilter]=useState('ALL')
  const [statusFilter,setStatusFilter]=useState('ALL')

  const loadBills=async()=>{
    setLoading(true)
    try{
      const [billResponse,paymentResponse,enrollmentResponse]=await Promise.all([api.get('/bills/'),api.get('/payments/'),api.get('/enrollments/')])
      setBills(billResponse.data.results||billResponse.data)
      setPayments(paymentResponse.data.results||paymentResponse.data)
      setEnrollments(enrollmentResponse.data.results||enrollmentResponse.data)
      setError('')
    }catch(error){
      setError(errorMessage(error,'Unable to load provider bills.'))
    }finally{
      setLoading(false)
    }
  }
  useEffect(()=>{loadBills()},[])

  const recordPayment=async(e)=>{
    e.preventDefault()
    setMessage('')
    setError('')
    if(!selectedBill || !amount){setMessage('Select a bill and enter an amount.');return}
    try{
      await api.post('/payments/',{
        bill:selectedBill,
        amount,
        method,
        reference,
        payment_date:localDate(),
      })
      setMessage('Payment recorded successfully.')
      setAmount('')
      setReference('')
      await loadBills()
    }catch(error){
      setError(errorMessage(error,'Unable to record payment.'))
    }
  }
  const generateBill=async(e)=>{
    e.preventDefault()
    setMessage('')
    setError('')
    setGeneratingBill(true)
    try{
      const response=await api.post('/bills/generate/',billForm)
      setMessage(response.status===201?'Monthly bill generated successfully.':'Existing monthly bill recalculated successfully.')
      setShowBillForm(false)
      await loadBills()
    }catch(error){
      setError(errorMessage(error,'Unable to generate this monthly bill.'))
    }finally{
      setGeneratingBill(false)
    }
  }
  const total=bills.reduce((sum,b)=>sum+Number(b.total_amount||0),0)
  const paid=bills.reduce((sum,b)=>sum+Number(b.paid_amount||0),0)
  const pending=bills.reduce((sum,b)=>sum+Math.max(Number(b.total_amount||0)-Number(b.paid_amount||0),0),0)
  const months=[...new Set(bills.map(bill=>bill.month).filter(Boolean))]
  const billableStudents=[...new Set(enrollments.filter(enrollment=>['ACTIVE','COMPLETED'].includes(enrollment.status)).map(enrollment=>String(enrollment.student)))]
  const recentPayments=[...payments].sort((a,b)=>b.payment_date.localeCompare(a.payment_date)).slice(0,5)
  const filteredBills=bills.filter(bill=>{
    const matchesText=`${bill.student} ${bill.id}`.toLowerCase().includes(query.toLowerCase())
    return matchesText&&(monthFilter==='ALL'||bill.month===monthFilter)&&(statusFilter==='ALL'||bill.status===statusFilter)
  })
  const openPaymentForm=(bill)=>{
    if(bill){
      setSelectedBill(String(bill.id))
      setAmount(String(Math.max(Number(bill.total_amount)-Number(bill.paid_amount),0)))
    }
    setShowPaymentForm(true)
    requestAnimationFrame(()=>paymentForm.current?.scrollIntoView({behavior:'smooth',block:'center'}))
  }
  return <WorkspaceLayout role="PROVIDER" title="Billing & payments" subtitle="Clear accounts. Stronger relationships.">
    <section className="metric-row billing-metrics"><article className="metric"><small>Total billed</small><h2>{loading?'—':`₹${total}`}</h2><p>Backend monthly bills</p></article><article className="metric"><small>Payments received</small><h2>{loading?'—':`₹${paid}`}</h2><p>Ledger payments</p></article><article className="metric"><small>Advance applied</small><h2>—</h2><p>Not tracked in the payment ledger</p></article><article className="metric featured"><small>Pending amount</small><h2>{loading?'—':`₹${pending}`}</h2><p>{loading?'Loading bills':`${bills.length} student statement(s)`}</p></article></section>
    {(error||message)&&<div className="notice" role="alert">{error||message}</div>}
    {showPaymentForm&&<form ref={paymentForm} className="card payment-form" onSubmit={recordPayment} style={{marginBottom:'14px'}}>
      <div className="card-heading"><h3>Record a payment</h3><button className="view-link" type="button" onClick={()=>setShowPaymentForm(false)}>Close</button></div>
      <div className="date-row">
        <label>Student bill<select value={selectedBill} onChange={e=>setSelectedBill(e.target.value)}><option value="">Select bill</option>{bills.map(bill=><option key={bill.id} value={bill.id}>Student #{bill.student} · ₹{Math.max(Number(bill.total_amount)-Number(bill.paid_amount),0)} pending</option>)}</select></label>
        <label>Amount<input type="number" min="1" step="0.01" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="Enter amount"/></label>
      </div>
      <div className="date-row"><label>Method<select value={method} onChange={e=>setMethod(e.target.value)}><option>CASH</option><option>UPI</option></select></label><label>Reference<input value={reference} onChange={e=>setReference(e.target.value)} placeholder="UPI or cash reference"/></label></div>
      <button className="primary-wide" type="submit">Record payment</button>
    </form>}
    {showBillForm&&<form className="card payment-form" onSubmit={generateBill} style={{marginBottom:'14px'}}><div className="card-heading"><h3>Generate monthly bill</h3><button className="view-link" type="button" onClick={()=>setShowBillForm(false)}>Close</button></div><div className="date-row"><label>Student<select value={billForm.student} onChange={event=>setBillForm({...billForm,student:event.target.value})} required><option value="">Select student</option>{billableStudents.map(student=><option key={student} value={student}>Student #{student}</option>)}</select></label><label>Billing month<input type="month" value={billForm.month} onChange={event=>setBillForm({...billForm,month:event.target.value})} required/></label></div>{billableStudents.length===0&&<p>No billable enrollments are available.</p>}<button className="primary-wide" type="submit" disabled={generatingBill||billableStudents.length===0}>{generatingBill?'Generating…':'Generate bill from enrollment records'}</button></form>}
    <article className="card student-bills"><div className="card-heading"><h3>Student bills</h3><div><select aria-label="Filter by month" value={monthFilter} onChange={event=>setMonthFilter(event.target.value)}><option value="ALL">All months</option>{months.map(month=><option key={month} value={month}>{month}</option>)}</select><select aria-label="Filter by payment status" value={statusFilter} onChange={event=>setStatusFilter(event.target.value)}><option value="ALL">All statuses</option><option value="PENDING">Pending</option><option value="PARTIAL">Part-paid</option><option value="PAID">Paid</option></select><button className="publish" type="button" onClick={()=>setShowBillForm(value=>!value)}>Generate bill</button><button className="publish" type="button" onClick={()=>openPaymentForm()}>Record payment</button></div></div><label className="search">⌕ <input placeholder="Search by student name or ID…" value={query} onChange={event=>setQuery(event.target.value)}/></label><table><thead><tr><th>STUDENT</th><th>MEALS</th><th>BILL</th><th>PAID</th><th>ADVANCE</th><th>PENDING</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>{loading?<tr><td colSpan="8">Loading provider bills…</td></tr>:filteredBills.length?filteredBills.map(bill=><tr key={bill.id}><td>Student #{bill.student}</td><td>{bill.payable_meals}</td><td>₹{bill.total_amount}</td><td>₹{bill.paid_amount}</td><td>—</td><td>₹{Math.max(Number(bill.total_amount)-Number(bill.paid_amount),0)}</td><td><span className={`status ${bill.status==='PAID'?'paid':bill.status==='PARTIAL'?'preparing':'pending'}`}>{bill.status}</span></td><td><button className="view-link" type="button" onClick={()=>openPaymentForm(bill)}>Record</button></td></tr>):<tr><td colSpan="8">{bills.length?'No bills match these filters.':'No provider bill records found.'}</td></tr>}</tbody></table></article>
    <article className="card recent-payments"><div className="card-heading"><h3>Recent payment records</h3></div><table><thead><tr><th>STUDENT</th><th>METHOD · REFERENCE</th><th>AMOUNT</th><th>DATE</th></tr></thead><tbody>{loading?<tr><td colSpan="4">Loading payment records…</td></tr>:recentPayments.length?recentPayments.map(payment=><tr key={payment.id}><td>Student #{payment.student}</td><td>{payment.method} · {payment.reference||`PAY-${payment.id}`}</td><td>₹{payment.amount}</td><td>{payment.payment_date}</td></tr>):<tr><td colSpan="4">No payment records found.</td></tr>}</tbody></table></article>
  </WorkspaceLayout>
}
