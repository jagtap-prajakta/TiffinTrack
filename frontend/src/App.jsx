
import './App.css'
import mealImage from './assets/tiffin-meal.jpg'

// Homepage of TiffinTrack
function App() {

  // These functions are for the frontend demo.
  // Actual login and registration will be connected later.

  function handleLogin() {
    alert("Login page will be available soon!")
  }

  function handleRegister() {
    alert("Registration page will be available soon!")
  }

  return (
    <div>

      {/* Navigation Bar */}
      <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm">
        <div className="container">

          <a className="navbar-brand fw-bold" href="#home">
            <span className="brand-icon">🍱</span> TiffinTrack
          </a>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarMenu"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="navbarMenu">
            <ul className="navbar-nav ms-auto align-items-lg-center">

              <li className="nav-item">
                <a className="nav-link" href="#home">Home</a>
              </li>

              <li className="nav-item">
                <a className="nav-link" href="#features">Features</a>
              </li>

              <li className="nav-item">
                <a className="nav-link" href="#how-it-works">How It Works</a>
              </li>

              <li className="nav-item ms-lg-3">
                <button className="btn login-btn" onClick={handleLogin}>
                  Login
                </button>
              </li>

              <li className="nav-item ms-lg-2">
                <button className="btn register-btn" onClick={handleRegister}>
                  Register
                </button>
              </li>

            </ul>
          </div>
        </div>
      </nav>


      {/* Hero Section */}
      <section className="hero-section" id="home">
        <div className="container">
          <div className="row align-items-center">

            <div className="col-lg-6 hero-content">

              <span className="hero-label">
                SMART TIFFIN MANAGEMENT
              </span>

              <h1>
                Your Daily Meals,
                <span> Made Simple.</span>
              </h1>

              <p>
                Say goodbye to confusing messages and manual records.
                TiffinTrack makes managing your daily meals, meal plans
                and payments easier than ever.
              </p>

              <div className="hero-buttons">
                <button className="btn get-started-btn" onClick={handleRegister}>
                  Get Started →
                </button>

                <a href="#features" className="explore-btn">
                  Explore Features
                </a>
              </div>

              <div className="hero-note">
                <span>✓</span> Easy Meal Management
                <span>✓</span> Simple Billing
              </div>

            </div>

            {/* Hero Image */}
            <div className="col-lg-6 hero-image">
              <img
                // src="https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1000&q=85"
                src={mealImage}
                alt="Fresh and healthy meal served in a bowl"
              />
              <div className="image-caption">
                <span>🥗</span>
                Fresh meals, better planning!
              </div>
            </div>

          </div>
        </div>
      </section>


      {/* Features Section */}
      <section className="features-section" id="features">
        <div className="container">

          <div className="section-heading">
            <span>WHAT WE OFFER</span>
            <h2>Everything You Need, In One Place</h2>
            <p>
              Manage your tiffin service without the daily hassle.
            </p>
          </div>

          <div className="row g-4">

            {/* Feature 1 */}
            <div className="col-md-6 col-lg-3">
              <div className="feature-card">
                <div className="feature-icon">🍱</div>
                <h5>Meal Plans</h5>
                <p>
                  Explore available meal plans and choose what suits you.
                </p>
              </div>
            </div>

            {/* Feature 2 */}
            <div className="col-md-6 col-lg-3">
              <div className="feature-card">
                <div className="feature-icon">📅</div>
                <h5>Easy Meal Skipping</h5>
                <p>
                  Skip a meal in advance whenever you don't need it.
                </p>
              </div>
            </div>

            {/* Feature 3 */}
            <div className="col-md-6 col-lg-3">
              <div className="feature-card">
                <div className="feature-icon">💳</div>
                <h5>Smart Billing</h5>
                <p>
                  Keep track of your monthly bills and payments easily.
                </p>
              </div>
            </div>

            {/* Feature 4 */}
            <div className="col-md-6 col-lg-3">
              <div className="feature-card">
                <div className="feature-icon">🥘</div>
                <h5>Daily Menu Updates</h5>
                <p>
                  Stay updated with daily and weekly meal menus.
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>


      {/* How It Works Section */}
      <section className="how-section" id="how-it-works">
        <div className="container">

          <div className="section-heading">
            <span>SIMPLE PROCESS</span>
            <h2>How TiffinTrack Works</h2>
            <p>Getting started is easy. Just follow these steps.</p>
          </div>

          <div className="row g-4">

            <div className="col-md-3">
              <div className="step-card">
                <div className="step-number">01</div>
                <h5>Create Your Account</h5>
                <p>Register to get started with TiffinTrack.</p>
              </div>
            </div>

            <div className="col-md-3">
              <div className="step-card">
                <div className="step-number">02</div>
                <h5>Choose a Meal Plan</h5>
                <p>Find a meal plan that matches your needs.</p>
              </div>
            </div>

            <div className="col-md-3">
              <div className="step-card">
                <div className="step-number">03</div>
                <h5>Manage Your Meals</h5>
                <p>Check menus and manage your meal skips.</p>
              </div>
            </div>

            <div className="col-md-3">
              <div className="step-card">
                <div className="step-number">04</div>
                <h5>Track Your Payments</h5>
                <p>View your bills and keep track of payments.</p>
              </div>
            </div>

          </div>
        </div>
      </section>


      {/* Call To Action Section */}
      <section className="cta-section">
        <div className="container text-center">
          <h2>Ready to Make Meal Management Easier?</h2>
          <p>
            Join TiffinTrack and experience a simpler way to manage your meals.
          </p>
          <button className="btn cta-btn" onClick={handleRegister}>
            Get Started Today →
          </button>
        </div>
      </section>


      {/* Footer */}
      <footer className="footer">
        <div className="container">

          <div className="row align-items-center">

            <div className="col-md-6">
              <h4>🍱 TiffinTrack</h4>
              <p>Smart Tiffin Meal Plan and Billing System</p>
            </div>

            <div className="col-md-6 text-md-end">
              <p>Developed by Prajakta Jagtap & Juie Khadtare</p>
              <p className="copyright">
                © 2026 TiffinTrack. All rights reserved.
              </p>
            </div>

          </div>

        </div>
      </footer>

    </div>
  )
}

export default App
