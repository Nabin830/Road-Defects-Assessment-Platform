function Home() {
  return (
    <div>
      <h1 className="page-title">Smart Road Defects Assessment Platform</h1>

      <div className="card hero-card">
        <p className="hero-subtitle">
          A smart web platform for reporting road defects, tracking repair progress,
          assigning contractors, and improving communication between the public,
          administrators, and repair teams.
        </p>

        <span className="badge">Road Reporting • Admin Management • Contractor Tracking</span>
      </div>

      <div className="grid">
        <div className="card">
          <h2 className="section-title">Main Features</h2>

          <div className="feature-list">
            <div className="feature-item">User registration and secure login</div>
            <div className="feature-item">Road defect reporting with image upload</div>
            <div className="feature-item">Current location, map click, and address search</div>
            <div className="feature-item">Admin assignment of contractors</div>
            <div className="feature-item">Contractor repair updates and notes</div>
            <div className="feature-item">Defect tracking through My Reports and View Defects</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;