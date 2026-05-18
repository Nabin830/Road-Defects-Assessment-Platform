import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import RecentActivity from "../components/RecentActivity";

function Dashboard() {
  const navigate = useNavigate();

  const savedUser = JSON.parse(localStorage.getItem("user"));
  const userId = savedUser?.id;
  const userRole = savedUser?.role;

  const [usersMap, setUsersMap] = useState({});
  const [myDefects, setMyDefects] = useState([]);

  useEffect(() => {
    API.get("/users")
      .then((response) => {
        const map = {};
        (response.data.users || []).forEach((userItem) => {
          map[userItem.id] = userItem;
        });
        setUsersMap(map);
      })
      .catch((error) => {
        console.error("Failed to load users:", error);
      });

    if (userRole === "user" && userId) {
      API.get(`/my-defects/${userId}`)
        .then((response) => {
          setMyDefects(response.data.defects || []);
        })
        .catch((error) => {
          console.error("Failed to load user defects:", error);
        });
    }
  }, [userId, userRole]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/login");
  };

  const stats = useMemo(() => {
    const total = myDefects.length;
    const pending = myDefects.filter((d) => d.status === "Pending").length;
    const inProgress = myDefects.filter((d) => d.status === "In Progress").length;
    const completed = myDefects.filter((d) => d.status === "Completed").length;

    return { total, pending, inProgress, completed };
  }, [myDefects]);

  return (
    <div>
      <h1 className="page-title">Dashboard</h1>

      {savedUser ? (
        <>
          <div className="dashboard-stats">
            <div className="stat-box">
              <div className="stat-label">User Name</div>
              <div className="stat-value">{savedUser.name}</div>
            </div>

            <div className="stat-box">
              <div className="stat-label">Role</div>
              <div className="stat-value" style={{ fontSize: "20px" }}>
                {savedUser.role}
              </div>
            </div>

            <div className="stat-box">
              <div className="stat-label">Email</div>
              <div className="stat-value" style={{ fontSize: "18px" }}>
                {savedUser.email}
              </div>
            </div>
          </div>

          {userRole === "user" && (
            <div className="dashboard-stats">
              <div className="stat-box">
                <div className="stat-label">My Total Reports</div>
                <div className="stat-value">{stats.total}</div>
              </div>

              <div className="stat-box">
                <div className="stat-label">Pending</div>
                <div className="stat-value">{stats.pending}</div>
              </div>

              <div className="stat-box">
                <div className="stat-label">In Progress</div>
                <div className="stat-value">{stats.inProgress}</div>
              </div>

              <div className="stat-box">
                <div className="stat-label">Completed</div>
                <div className="stat-value">{stats.completed}</div>
              </div>
            </div>
          )}

          <div className="card">
            {userRole === "admin" && (
              <p className="info-text">
                You can manage road defects, assign contractors, and monitor progress.
              </p>
            )}

            {userRole === "user" && (
              <p className="info-text">
                You can report road defects, upload images, and track your repair updates.
              </p>
            )}

            {userRole === "contractor" && (
              <p className="info-text">
                You can view assigned work, update repair status, and add repair notes.
              </p>
            )}

            <button onClick={handleLogout}>Logout</button>
          </div>

          <RecentActivity usersMap={usersMap} />
        </>
      ) : (
        <p>No user logged in.</p>
      )}
    </div>
  );
}

export default Dashboard;