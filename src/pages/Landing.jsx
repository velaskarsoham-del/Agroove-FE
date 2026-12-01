import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getHomePath, isAuthenticated } from "../services/auth";

function Landing() {
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated()) {
      navigate(getHomePath(), { replace: true });
    }
  }, [navigate]);

  return (
    <div className="agrove-home">

      {/* NAVBAR */}
      <nav className="home-navbar">
        <div className="home-logo">AGROVE</div>

        <div className="home-nav-links">
          <a href="#features">Features</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#about">About</a>
        </div>

        <div className="home-nav-buttons">
          <button
            className="home-signin"
            onClick={() => navigate("/login")}
          >
            Sign In
          </button>

          <button
            className="home-start"
            onClick={() => navigate("/signup")}
          >
            Get Started
          </button>
        </div>
      </nav>


      <main>

        {/* HERO */}
        <section className="home-hero">

          <div className="home-hero-content">

            <div className="home-hero-label">
              DIGITAL FARM MANAGEMENT
            </div>

            <h1>
              Your farm.
              <span>Better organized.</span>
            </h1>

            <p>
              Agrove gives you one simple space to manage your fields,
              record everyday farming activities, and keep your farm
              information clear throughout the season.
            </p>

            <div className="home-hero-buttons">

              <button
                className="home-primary-action"
                onClick={() => navigate("/signup")}
              >
                Get Started
                <span>→</span>
              </button>

              <button
                className="home-secondary-action"
                onClick={() => navigate("/login")}
              >
                Sign In
              </button>

            </div>

          </div>


          {/* SIMPLE HERO BOX */}

          <div className="hero-box">

            <div className="hero-box-inner">

              <div className="hero-box-label">
                AGROVE
              </div>

              <div className="hero-box-main">
                <h2>
                  A clearer
                  <span>space for</span>
                  your farm.
                </h2>
              </div>

              <div className="hero-box-bottom">
                <div></div>
                <p>
                  DIGITAL FARM
                  <br />
                  MANAGEMENT
                </p>
              </div>

            </div>

          </div>

        </section>


        {/* FEATURES */}

        <section
          className="home-features"
          id="features"
        >

          <div className="home-section-heading">

            <div className="section-label">
              WHAT AGROVE OFFERS
            </div>

            <h2>
              Everything important,
              <span>in one place.</span>
            </h2>

            <p>
              Keep your essential farm information organized without
              making everyday record keeping complicated.
            </p>

          </div>


          <div className="home-feature-grid">

            <div className="home-feature feature-green">

              <div className="feature-number">
                FIELD
              </div>

              <h3>
                Manage Your Fields
              </h3>

              <p>
                Register your fields and keep their important details
                together, including field area, main crop and soil type.
              </p>

              <div className="feature-bottom">
                <span>Crop</span>
                <span>Area</span>
                <span>Soil</span>
              </div>

            </div>


            <div className="home-feature feature-blue">

              <div className="feature-number">
                ACTIVITY
              </div>

              <h3>
                Record Your Work
              </h3>

              <p>
                Record sowing, irrigation, fertiliser, pesticide and
                harvest activities with their dates and notes.
              </p>

              <div className="feature-bottom">
                <span>Sowing</span>
                <span>Irrigation</span>
                <span>Harvest</span>
              </div>

            </div>


            <div className="home-feature feature-orange">

              <div className="feature-number">
                RECORDS
              </div>

              <h3>
                Understand Your Farm
              </h3>

              <p>
                Keep your farming information together so you can
                clearly view and understand your farm records.
              </p>

              <div className="feature-bottom">
                <span>Overview</span>
                <span>History</span>
                <span>Insights</span>
              </div>

            </div>

          </div>

        </section>


        {/* HOW IT WORKS */}

        <section
          className="home-how"
          id="how-it-works"
        >

          <div className="how-heading">

            <div className="section-label">
              HOW AGROVE WORKS
            </div>

            <h2>
              From your fields
              <span>to your records.</span>
            </h2>

          </div>


          <div className="how-flow">

            <div className="how-step">

              <div className="how-step-title">
                SET UP
              </div>

              <h3>
                Your Fields
              </h3>

              <p>
                Add your field name, area, crop and soil information
                to create your farm records.
              </p>

            </div>


            <div className="how-divider">
              →
            </div>


            <div className="how-step">

              <div className="how-step-title">
                RECORD
              </div>

              <h3>
                Your Activities
              </h3>

              <p>
                Keep track of the work happening on your fields
                throughout the farming season.
              </p>

            </div>


            <div className="how-divider">
              →
            </div>


            <div className="how-step">

              <div className="how-step-title">
                UNDERSTAND
              </div>

              <h3>
                Your Farm
              </h3>

              <p>
                View your farm information clearly and keep your
                records useful and organized.
              </p>

            </div>

          </div>

        </section>


        {/* ABOUT */}

        <section
          className="home-about"
          id="about"
        >

          <div className="about-content">

            <div className="section-label about-label">
              ABOUT AGROVE
            </div>

            <h2>
              Simple records.
              <span>Better organized farming.</span>
            </h2>

            <p>
              Agrove is a digital farm management and advisory portal
              designed to make everyday farm record keeping simpler.
              It brings fields, farming activities and important farm
              information together in one organized space.
            </p>

            <p>
              Instead of keeping important details scattered across
              different places, Agrove helps you keep your farm records
              clear and accessible.
            </p>

            <button
              onClick={() => navigate("/signup")}
              className="about-button"
            >
              Create Your Farm Space
              <span>→</span>
            </button>

          </div>


          <div className="about-highlight">

            <div className="highlight-heading">
              AGROVE
            </div>

            <div className="highlight-line"></div>

            <p>
              Your fields.
              <br />
              Your activities.
              <br />
              Your farm records.
            </p>

          </div>

        </section>


        {/* CTA */}

        <section className="home-cta">

          <div>

            <div className="section-label cta-label">
              START WITH AGROVE
            </div>

            <h2>
              Give your farm
              <span>a clearer space.</span>
            </h2>

            <p>
              Start organizing your fields and farm activities today.
            </p>

          </div>

          <button
            onClick={() => navigate("/signup")}
            className="cta-button"
          >
            Get Started
            <span>→</span>
          </button>

        </section>

      </main>


      {/* FOOTER */}

      <footer className="home-footer">

        <div className="footer-logo">
          AGROVE
        </div>

        <p>
          Digital Farm Management & Advisory Portal
        </p>

      </footer>

    </div>
  );
}

export default Landing;