function Unauthorized() {
  return (
    <div>
      <h1 className="page-title">Access Denied</h1>

      <div className="card form-card" style={{ textAlign: "center" }}>
        <p className="info-text">
          You are not allowed to access this page.
        </p>
        <p className="small-text">
          Please go back and sign in with the correct account role.
        </p>
      </div>
    </div>
  );
}

export default Unauthorized;