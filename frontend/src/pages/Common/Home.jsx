import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import api from '../../services/api'

export default function Home() {
  const { user } = useAuth()
  const [providers, setProviders] = useState([])
  const [loadingProviders, setLoadingProviders] = useState(true)
  const [providerError, setProviderError] = useState('')

  useEffect(() => {
    api.get('/providers/')
      .then(({ data }) => setProviders(data))
      .catch(() => setProviderError('Kitchen listings are temporarily unavailable.'))
      .finally(() => setLoadingProviders(false))
  }, [])

  const featuredProvider = providers[0]

  return (
    <div className="home">
      <header className="home-nav"><Link className="brand" to="/">TiffinTrack</Link><nav><a href="#features">Why TiffinTrack</a><a href="#how">How it works</a>{user ? <Link to="/dashboard">Dashboard</Link> : <><Link to="/login">Log in</Link><Link className="btn small" to="/register">Get started</Link></>}</nav></header>
      <section className="hero">
        <div className="hero-copy"><small>HOME-STYLE MEALS, SMARTER ROUTINES.</small><h1>Your Daily Meals,<br />Simplified.</h1><p>A meal plan that keeps up with college life.</p><p className="muted">Manage your tiffin subscription, skip when you're away, and know exactly what you're paying. All in one place.</p><div className="hero-actions"><Link className="btn" to="/register">Find your meal plan &nbsp;→</Link><Link to="/register?role=provider">I’m a tiffin provider</Link></div></div>
        <div className="hero-card"><small>APPROVED LOCAL KITCHENS</small><h3>{featuredProvider?.kitchen_name || 'Find your nearby kitchen'}</h3>
          {featuredProvider ? <><p>{featuredProvider.city || 'Local provider'} · {featuredProvider.address || 'Home-style meals'}</p><Link className="btn" to={user ? '/dashboard' : '/register'}>Explore TiffinTrack →</Link><p>{providers.length} approved kitchen{providers.length === 1 ? '' : 's'}</p></> : <p>{loadingProviders ? 'Loading kitchens...' : providerError || 'No kitchens are listed yet.'}</p>}
        </div>
      </section>
      <div className="trust-strip"><span>✓ Flexible meal skips</span><span>✓ Transparent monthly billing</span><span>✓ Less waste. Better planning.</span></div>
      <section className="features" id="features"><small>Built for your everyday.</small><h2>For students who need good meals, and kitchens that make them happen.</h2><div className="feature-grid"><article><b>01</b><h3>A plan that feels like home</h3><p>Choose lunch, dinner or both. See what's cooking weekly, and follow your routine.</p></article><article><b>02</b><h3>Away? Just skip ahead.</h3><p>Let your provider know before cutoff. No wasted meals, no unnecessary charges.</p></article><article><b>03</b><h3>Every meal. Every rupee.</h3><p>Track meals, holiday credits and payments with a clear monthly statement.</p></article></div></section>
      <section className="how" id="how"><h2>A simpler routine in 3 steps</h2><div><b>1</b><span><strong>Choose your plan</strong><small>Find your kitchen and select your meals.</small></span><b>2</b><span><strong>Make it yours</strong><small>Pick menus and manage meal skips.</small></span><b>3</b><span><strong>Settle up, stress-free</strong><small>Pay only for what you eat.</small></span></div></section>
      <section className="cta"><strong>Your next meal, already planned.</strong><Link to="/register" className="white-btn">Create your account →</Link></section>
      <footer><b>TiffinTrack</b><span>Made for students. Built for local kitchens.</span><small>© TiffinTrack · Privacy · Support</small></footer>
    </div>
  )
}
