import { useEffect, useState } from "react";
import API from "../services/api";
import RepairUpdatesList from "../components/RepairUpdatesList";

function MyReports() {
  const user = JSON.parse(localStorage.getItem("user"));
  const [defects, setDefects] = useState([]);
  const [usersMap, setUsersMap] = useState({});
  const [message, setMessage] = useState("Loading your reports...");

  useEffect(() => {
    if (!user) return;

    API.get(`/my-defects/${user.id}`)
      .then((response) => {
        setDefects(response.data.defects);
        if (response.data.defects.length === 0) {
          setMessage("You have not reported any road defects yet.");
        }
      })
      .catch((error) => {
        console.error(error);
        setMessage("Failed to load your reports");
      });

    API.get("/users")
      .then((response) => {
        const map = {};
        response.data.users.forEach((userItem) => {
          map[userItem.id] = userItem;
        });
        setUsersMap(map);
      })
      .catch((error) => {
        console.error("Failed to load users:", error);
      });
  }, [user]);

  return (
    <div>
      <h1 className="page-title">My Reported Defects</h1>

      {defects.length === 0 ? (
        <div className="card">
          <p>{message}</p>
        </div>
      ) : (
        <div className="grid">
          {defects.map((defect) => (
            <div key={defect.id} className="card">
              <h3 style={{ marginBottom: "12px" }}>{defect.title}</h3>

              <p className="info-text"><strong>Description:</strong> {defect.description}</p>

              {defect.image && (
                <div style={{ margin: "12px 0" }}>
                  <img
                    src={`http://127.0.0.1:5000/uploads/${defect.image}`}
                    alt="Reported road defect"
                    style={{
                      width: "100%",
                      maxHeight: "300px",
                      objectFit: "cover",
                      borderRadius: "12px",
                      border: "1px solid #334155",
                    }}
                  />
                </div>
              )}

              <p className="info-text"><strong>Location:</strong> {defect.location}</p>
              <p className="info-text"><strong>Latitude:</strong> {defect.latitude ?? "Not selected"}</p>
              <p className="info-text"><strong>Longitude:</strong> {defect.longitude ?? "Not selected"}</p>
              <p className="info-text"><strong>Type:</strong> {defect.defect_type}</p>
              <p className="info-text"><strong>Severity:</strong> {defect.severity}</p>
              <p className="info-text"><strong>Status:</strong> {defect.status}</p>

              <p className="info-text">
                <strong>Assigned To:</strong>{" "}
                {defect.assigned_to
                  ? usersMap[defect.assigned_to]?.name || `User ID ${defect.assigned_to}`
                  : "Not assigned"}
              </p>

              <RepairUpdatesList defectId={defect.id} usersMap={usersMap} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyReports;