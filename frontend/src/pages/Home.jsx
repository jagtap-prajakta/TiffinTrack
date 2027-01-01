
import { Link } from 'react-router-dom'
import './Home.css'

function Home() {
  return (
    <div className="home-page">

      {/* Navigation */}
      <header className="home-navbar">
        <Link to="/" className="home-logo">TiffinTrack</Link>

        <nav className="home-nav-links">
          <a href="#features">Why TiffinTrack</a>
          <a href="#how-it-works">How it works</a>
        </nav>

        <div className="home-nav-buttons">
          <Link to="/login" className="home-login">Sign in</Link>
          <Link to="/register" className="home-get-started">
            Get started
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="home-hero">
        <div className="hero-content">
          <span className="hero-label">YOUR DAILY MEAL ROUTINE, SIMPLIFIED</span>

          <h1>
            Your Daily Meals,<br />
            Simplified.
          </h1>

          <p className="hero-description">
            A meal plan that keeps up with college life.
            Manage your tiffin subscription, skip meals when
            you are away, and see exactly what you pay.
          </p>

          <div className="hero-buttons">
            <Link to="/meal-plans" className="hero-primary-button">
              Find your meal plan →
            </Link>

            <Link to="/register" className="hero-secondary-button">
              I'm a tiffin provider
            </Link>
          </div>

          <p className="hero-note">
            No delivery drama. Just your meals, planned.
          </p>
        </div>

        {/* Dashboard Preview */}
        <div className="hero-preview">
          <div className="preview-card">

            <div className="preview-top">
              <span>YOUR TIFFIN DASHBOARD</span>
              <span className="preview-status">● ACTIVE</span>
            </div>

            <h3>Good afternoon, User</h3>
            <p className="preview-subtitle">
              Here's your meal update for today.
            </p>

            <div className="preview-plan">
              <div>
                <small>Current plan</small>
                <strong>Everyday Veg</strong>
                <span>Lunch + Dinner · ₹70 / meal</span>
              </div>
              <span className="preview-active">ACTIVE</span>
            </div>

            <div className="preview-menu">
              <div>
                <small>TODAY'S LUNCH</small>
                <strong>Dal tadka, jeera rice</strong>
                <span>12:30 PM – 2:00 PM</span>
              </div>

              <div>
                <small>TODAY'S DINNER</small>
                <strong>Rajma & steamed rice</strong>
                <span>7:30 PM – 9:00 PM</span>
              </div>
            </div>

            <div className="preview-summary">
              <div>
                <strong>40</strong>
                <span>Meals served</span>
              </div>
              <div>
                <strong>₹560</strong>
                <span>Pending bill</span>
              </div>
            </div>

            <div className="preview-skip">
              <span>Tomorrow's meal plans</span>
              <strong>Manage meal skips →</strong>
            </div>

          </div>
        </div>
      </section>

      {/* Benefits Strip */}
      <section className="home-benefits">
        <span>✓ Flexible meal skips</span>
        <span>✓ Transparent monthly billing</span>
        <span>✓ Less waste. Better planning.</span>
      </section>

      {/* Features */}
      <section className="home-features" id="features">
        <div className="section-heading">
          <h2>Built for your everyday.</h2>
          <p>
            For students and tiffin providers, everything they need
            to manage daily meals in one place.
          </p>
        </div>

        <div className="feature-grid">

          <div className="home-feature-card">
            <span className="feature-number">01</span>
            <h3>A plan that feels like home</h3>
            <p>
              Choose a meal plan that fits your routine
              and enjoy regular home-style meals.
            </p>
          </div>

          <div className="home-feature-card">
            <span className="feature-number">02</span>
            <h3>Away? Just skip ahead.</h3>
            <p>
              Let your provider know when you are away.
              Skip meals before the cutoff time.
            </p>
          </div>

          <div className="home-feature-card">
            <span className="feature-number">03</span>
            <h3>Every meal. Every rupee.</h3>
            <p>
              Track meals, bills and payments with
              clear monthly billing.
            </p>
          </div>

        </div>
      </section>

      {/* How It Works */}
      <section className="home-how" id="how-it-works">
        <h2>A simpler routine in 3 steps</h2>

        <div className="steps-grid">
          <div className="home-step">
            <span>1</span>
            <div>
              <h3>Choose your plan</h3>
              <p>Pick the meal plan that suits your daily routine.</p>
            </div>
          </div>

          <div className="home-step">
            <span>2</span>
            <div>
              <h3>Make it yours</h3>
              <p>Check menus and manage your meal skips.</p>
            </div>
          </div>

          <div className="home-step">
            <span>3</span>
            <div>
              <h3>Settle up, stress-free</h3>
              <p>Pay easily and keep track of your monthly bills.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="home-cta">
        <div>
          <h2>Your next meal, already planned.</h2>
          <p>Make your daily tiffin routine simpler with TiffinTrack.</p>
        </div>

        <Link to="/register" className="cta-button">
          Create your account →
        </Link>
      </section>

      {/* Footer */}
      <footer className="home-footer">
        <Link to="/" className="home-logo">TiffinTrack</Link>
        <span>Your everyday meal routine, simplified.</span>

        <div>
          <Link to="/login">Sign in</Link>
          <Link to="/register">Register</Link>
        </div>
      </footer>

    </div>
  )
}

export default Home
