import { useEffect, useState } from "react";
import API from "../services/api";
import RepairUpdatesList from "../components/RepairUpdatesList";
import DefectLocationMap from "../components/DefectLocationMap";

function ViewDefects() {
  const [defects, setDefects] = useState([]);
  const [usersMap, setUsersMap] = useState({});
  const [message, setMessage] = useState("Loading defects...");

  useEffect(() => {
    API.get("/defects")
      .then((response) => {
        const defectList = response.data.defects || [];
        setDefects(defectList);

        if (defectList.length === 0) {
          setMessage("No road defects reported yet.");
        }
      })
      .catch((error) => {
        console.error("Failed to load defects:", error);
        setMessage("Failed to load defects");
      });

    API.get("/users")
      .then((response) => {
        const map = {};
        (response.data.users || []).forEach((user) => {
          map[user.id] = user;
        });
        setUsersMap(map);
      })
      .catch((error) => {
        console.error("Failed to load users:", error);
      });
  }, []);

  return (
    <div>
      <h1 className="page-title">All Reported Road Defects</h1>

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
                className="preview-image"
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
                <strong>Reported By:</strong>{" "}
                {usersMap[defect.reported_by]?.name || `User ID ${defect.reported_by}`}
              </p>

              <p className="info-text">
                <strong>Assigned To:</strong>{" "}
                {defect.assigned_to
                  ? usersMap[defect.assigned_to]?.name || `User ID ${defect.assigned_to}`
                  : "Not assigned"}
              </p>

              <DefectLocationMap
                latitude={defect.latitude}
                longitude={defect.longitude}
              />

              <RepairUpdatesList defectId={defect.id} usersMap={usersMap} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ViewDefects;