
import mealImage from '../assets/tiffin-meal.jpg'

import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import FeatureCard from '../components/FeatureCard'

// Main homepage component
function Home() {

  // Temporary registration function
  function handleRegister() {
    alert("Registration page will be available soon!")
  }

  return (
    <div>

      {/* Navigation Bar */}
      <Navbar />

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

            <FeatureCard
              icon="🍱"
              title="Meal Plans"
              description="Explore available meal plans and choose what suits you."
            />

            <FeatureCard
              icon="📅"
              title="Easy Meal Skipping"
              description="Skip a meal in advance whenever you don't need it."
            />

            <FeatureCard
              icon="💳"
              title="Smart Billing"
              description="Keep track of your monthly bills and payments easily."
            />

            <FeatureCard
              icon="🥘"
              title="Daily Menu Updates"
              description="Stay updated with daily and weekly meal menus."
            />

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
      <Footer />

    </div>
  )
}

export default Home
