import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'

export function Home() {
  return (
    <main className="public-home">
      <nav className="top-nav"><Link className="brand" to="/">TiffinTrack</Link><div className="nav-center">MEALS THAT FIT YOUR EVERYDAY</div><div><a href="#why-tiffin-track" className="nav-link">Why TiffinTrack</a><a href="#how-it-works" className="nav-link">How it works</a><Link to="/login" className="nav-button">Log in</Link><Link to="/student/register" className="get-started">Get started</Link></div></nav>
      <section className="hero-section">
        <div className="hero-copy"><small className="eyebrow">HOME-STYLE MEALS. SMARTER ROUTINES.</small><h1>Your Daily Meals,<br/>Simplified.</h1><p>A meal plan that keeps up with college life.<br/>Manage your tiffin subscription, skip when you are away, and know exactly what you owe. All in one place.</p><div className="hero-actions"><Link className="primary" to="/student/register">Find your meal plan <span>→</span></Link><Link className="secondary" to="/provider/login">I’m a tiffin provider</Link></div><small className="microcopy">No delivery charges · Join your college tiffin network</small></div>
        <div className="hero-card"><div className="mini-greeting">Good afternoon, <b>User</b></div><div className="mini-plan"><div><small>Active plan</small><strong>Everyday Veg</strong><p>Lunch + dinner · Annapurna Kitchen</p></div><b>ACTIVE</b></div><div className="mini-order"><small>On today's menu</small><strong>Dal tadka, jeera rice, roti & seasonal sabzi</strong><p>LUNCH · 12:30 PM – 2:00 PM</p></div><div className="mini-stats"><div><small>Meals enjoyed</small><b>40</b></div><div><small>Pending bill</small><b>₹560</b></div></div><div className="mini-confirmation">✓ &nbsp; Tomorrow’s skip confirmed <small>View bill impact</small></div></div>
      </section>
      <section className="trust-bar"><span>✦ Flexible meal plans</span><span>✦ Transparent monthly billing</span><span>✦ Less waste, better planning</span></section>
      <section className="features" id="why-tiffin-track"><h2>Built for your everyday.</h2><p>For students who need good meals, and kitchens that make them happen.</p><div className="feature-grid"><article><small>01</small><h3>A plan that feels like home</h3><p>Choose lunch, dinner, or both. See your kitchen’s weekly menu before you commit.</p></article><article><small>02</small><h3>Away? Just skip ahead.</h3><p>Let your provider know before cutoff. No wasted meals. No unnecessary charges.</p></article><article><small>03</small><h3>Every meal. Every rupee.</h3><p>Track meals, holidays and payments with a clear monthly statement.</p></article></div><h3 className="routine" id="how-it-works">A simpler routine in 3 steps</h3><div className="steps"><div><b>1</b><strong>Choose your plan</strong><small>Find your kitchen and pick your meals.</small></div><div><b>2</b><strong>Make it yours</strong><small>Check menus and manage meal skips.</small></div><div><b>3</b><strong>Settle up, stress-free</strong><small>Pay only for what you eat.</small></div></div></section>
      <section className="home-cta"><strong>Your next meal, already planned.</strong><Link to="/student/register">Create your account →</Link></section>
      <footer><b>TiffinTrack</b><span>Daily meals. Less worry.</span><small>© 2026 TiffinTrack · Terms · Privacy</small></footer>
    </main>
  )
}

export function Login({ providerOnly=false }) {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form,setForm] = useState({email:'',password:''})
  const [error,setError] = useState('')
  const submit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const user = await login(form)
      if (providerOnly && user.role !== 'PROVIDER') throw new Error('This login is for providers only.')
      navigate(user.role === 'STUDENT' ? '/student/dashboard' : user.role === 'PROVIDER' ? '/provider/dashboard' : '/admin/dashboard')
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Unable to log in.')
    }
  }
  const chooseRole=(provider)=>navigate(provider?'/provider/login':'/login')
  return (
    <main className="auth-page"><aside className="auth-showcase"><Link to="/" className="auth-brand">TiffinTrack</Link><h1>A little planning.<br/>A lot of peace<br/>of mind.</h1><p>Good meals are one less thing to worry about.<br/>Your subscription, skips and bills — together.</p><small>✓ &nbsp; A weekly menu you can count on<br/>✓ &nbsp; Flexible skips before the cutoff<br/>✓ &nbsp; Monthly bills with nothing hidden</small><footer>For students & independent tiffin providers.</footer></aside>
      <section className="auth-form-side"><Link className="back-link" to="/">← Back to home</Link><form onSubmit={submit}><h2>Welcome back.</h2><p>Your next meal is already one step closer.</p>{error && <div className="alert-error">{error}</div>}<label>I am a</label><div className="role-toggle"><button type="button" onClick={()=>chooseRole(false)} className={!providerOnly?'selected':''}>Student</button><button type="button" onClick={()=>chooseRole(true)} className={providerOnly?'selected':''}>Provider</button></div><label>Email address</label><input type="email" required placeholder={providerOnly?'hello@annapurnakitchen.in':'aarav.sharma@college.edu'} value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/><label>Password</label><input type="password" required placeholder="••••••••" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/><div className="form-options"><label><input type="checkbox"/> Keep me signed in</label><button type="button" className="text-button" onClick={()=>setError('Password reset is not configured. Contact an administrator.')}>Forgot password?</button></div><button className="auth-submit" type="submit">Log in to workspace →</button><p className="switch-auth">New to TiffinTrack? <Link to={providerOnly?'/provider/register':'/student/register'}>Create an account</Link></p></form><Link className="admin-link" to="/login">Administrator access →</Link><small className="auth-footer">A smarter routine starts with your next meal.</small></section>
    </main>
  )
}

export function Register({ provider=false }) {
  const navigate=useNavigate(); const [form,setForm]=useState({full_name:'',email:'',mobile:'',password:'',confirm_password:'',role:provider?'PROVIDER':'STUDENT'}); const [error,setError]=useState('')
  const submit=async(e)=>{e.preventDefault();setError('');try{await api.post('/auth/register/',form);navigate('/login')}catch(err){setError(err.response?.data?.detail || JSON.stringify(err.response?.data)||'Unable to register.')}}
  return (
    <main className="auth-page"><aside className="auth-showcase"><Link to="/" className="auth-brand">TiffinTrack</Link><h1>A little planning.<br/>A lot of peace<br/>of mind.</h1><p>Good meals are one less thing to worry about.<br/>Your subscription, skips and bills — together.</p><small>✓ &nbsp; A weekly menu you can count on<br/>✓ &nbsp; Flexible skips before the cutoff<br/>✓ &nbsp; Monthly bills with nothing hidden</small><footer>For students & independent tiffin providers.</footer></aside>
      <section className="auth-form-side"><Link className="back-link" to="/">← Back to home</Link><form onSubmit={submit}><h2>Start your better meal routine.</h2><p>Create an account to make everyday meals easier.</p>{error&&<div className="alert-error">{error}</div>}<label>I am a</label><div className="role-toggle"><button type="button" onClick={()=>navigate('/student/register')} className={!provider?'selected':''}>Student</button><button type="button" onClick={()=>navigate('/provider/register')} className={provider?'selected':''}>Provider</button></div><label>Full name</label><input required placeholder={provider?'Annapurna Kitchen':'Aarav Sharma'} value={form.full_name} onChange={e=>setForm({...form,full_name:e.target.value})}/><label>Email address</label><input type="email" required placeholder={provider?'hello@annapurnakitchen.in':'aarav.sharma@college.edu'} value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/><label>Mobile number</label><input required maxLength="10" placeholder="9876543210" value={form.mobile} onChange={e=>setForm({...form,mobile:e.target.value})}/><label>Password</label><input type="password" required placeholder="Create a strong password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/><label>Confirm password</label><input type="password" required value={form.confirm_password} onChange={e=>setForm({...form,confirm_password:e.target.value})}/><label className="terms"><input type="checkbox" required/> By signing up, you agree to our Terms & Privacy Policy.</label><button className="auth-submit" type="submit">Create account →</button><p className="switch-auth">Already have an account? <Link to={provider?'/provider/login':'/login'}>Log in</Link></p></form><small className="auth-footer">A smarter routine starts with your next meal.</small></section>
    </main>
  )
}

export function NotFound(){
  return <main className="auth-page"><section className="auth-form-side"><Link className="back-link" to="/">← Back to home</Link><div className="not-found"><small>404</small><h2>Page not found.</h2><p>This page may have moved or is not part of your workspace.</p><Link className="auth-submit" to="/">Return to TiffinTrack home</Link></div></section></main>
}
