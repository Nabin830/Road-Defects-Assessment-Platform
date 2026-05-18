import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../services/api";
import RepairUpdatesList from "../components/RepairUpdatesList";
import DefectLocationMap from "../components/DefectLocationMap";
import StatusBadge from "../components/StatusBadge";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";

function DefectDetails() {
  const { id } = useParams();
  const [defect, setDefect] = useState(null);
  const [usersMap, setUsersMap] = useState({});
  const [message, setMessage] = useState("Loading defect details...");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get(`/defects/${id}`)
      .then((response) => {
        setDefect(response.data.defect);
        setMessage("");
      })
      .catch((error) => {
        console.error(error);
        setMessage("Failed to load defect details");
      })
      .finally(() => {
        setLoading(false);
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
  }, [id]);

  if (loading) {
    return <LoadingState message="Loading defect details..." />;
  }

  if (!defect) {
    return (
      <EmptyState
        title="Defect Not Found"
        message={message || "The requested defect details could not be loaded."}
      />
    );
  }

  return (
    <div>
      <h1 className="page-title">Defect Details</h1>

      <div className="card">
        <h2 style={{ marginBottom: "12px" }}>{defect.title}</h2>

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

        <div className="info-text">
          <strong>Status:</strong><br />
          <StatusBadge status={defect.status} />
        </div>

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
    </div>
  );
}

export default DefectDetails;