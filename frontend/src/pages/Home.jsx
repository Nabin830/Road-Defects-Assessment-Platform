import { Link } from "react-router-dom";

function Home() {
  return (
    <main className="home-page">
      <section className="home-hero">
        <div className="hero-content">
          <span className="hero-badge">
            Road Reporting • Council Management • Contractor Tracking
          </span>

          <h1 className="page-title">
            Smart Road Defects Assessment Platform
          </h1>

          <p className="hero-subtitle">
            A smart web platform for reporting road defects, tracking repair
            progress, assigning contractors, and improving communication between
            the public, council administrators, and repair teams.
          </p>

          <div className="hero-actions">
            <Link to="/register" className="primary-btn">
              Report a Defect
            </Link>

            <Link to="/login" className="secondary-btn">
              Login
            </Link>
          </div>
        </div>

        <div className="hero-panel">
          <div className="status-card">
            <span className="status-label">Platform Status</span>
            <h3>Live Road Defect Tracking</h3>
            <p>
              Users can submit reports, admins can assign work, and contractors
              can update repair progress in one place.
            </p>
          </div>
        </div>
      </section>

      <section className="features-section">
        <div className="section-header">
          <h2>Main Features</h2>
          <p>
            The platform supports the full road defect workflow from report
            submission to repair completion.
          </p>
        </div>

        <div className="feature-grid">
          <div className="feature-card">
            <div className="feature-icon">🔐</div>
            <h3>Secure Access</h3>
            <p>
              User registration and secure login for public users, admins, and
              contractors.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">📸</div>
            <h3>Defect Reporting</h3>
            <p>
              Submit road defects with description, severity, location, and
              image upload.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">📍</div>
            <h3>Location Support</h3>
            <p>
              Use current location, map selection, or address search for
              accurate reporting.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">👷</div>
            <h3>Contractor Assignment</h3>
            <p>
              Admins can assign contractors to repair tasks and monitor
              progress.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🛠️</div>
            <h3>Repair Updates</h3>
            <p>
              Contractors can add repair notes and update the status of assigned
              work.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Report Tracking</h3>
            <p>
              Users and admins can track reports through My Reports and View
              Defects.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Home;