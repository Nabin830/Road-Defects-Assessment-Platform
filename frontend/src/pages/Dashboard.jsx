import { useNavigate } from "react-router-dom";

function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div>
      <h1 className="page-title">Dashboard</h1>

      {user ? (
        <>
          <div className="dashboard-stats">
            <div className="stat-box">
              <div className="stat-label">User Name</div>
              <div className="stat-value">{user.name}</div>
            </div>

            <div className="stat-box">
              <div className="stat-label">Role</div>
              <div className="stat-value" style={{ fontSize: "20px" }}>{user.role}</div>
            </div>

            <div className="stat-box">
              <div className="stat-label">Email</div>
              <div className="stat-value" style={{ fontSize: "18px" }}>{user.email}</div>
            </div>
          </div>

          <div className="card">
            {user.role === "admin" && (
              <p className="info-text">You can manage road defects, assign contractors, and update statuses.</p>
            )}

            {user.role === "user" && (
              <p className="info-text">You can report road defects, upload images, and track repair progress.</p>
            )}

            {user.role === "contractor" && (
              <p className="info-text">You can view assigned defects, update statuses, and add repair notes.</p>
            )}

            <button onClick={handleLogout}>Logout</button>
          </div>
        </>
      ) : (
        <p>No user logged in.</p>
      )}
    </div>
  );
}

export default Dashboard;