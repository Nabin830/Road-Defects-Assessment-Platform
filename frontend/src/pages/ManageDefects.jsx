import { useEffect, useState } from "react";
import API from "../services/api";

function ManageDefects() {
  const [defects, setDefects] = useState([]);
  const [contractors, setContractors] = useState([]);
  const [message, setMessage] = useState("");

  const fetchDefects = async () => {
    try {
      const response = await API.get("/defects");
      setDefects(response.data.defects || []);
    } catch (error) {
      console.error(error);
      setMessage("Failed to load defects");
    }
  };

  const fetchContractors = async () => {
    try {
      const response = await API.get("/contractors");
      setContractors(response.data.contractors || []);
    } catch (error) {
      console.error(error);
      setMessage("Failed to load contractors");
    }
  };

  useEffect(() => {
    fetchDefects();
    fetchContractors();
  }, []);

  const handleStatusChange = async (defectId, newStatus) => {
    try {
      const response = await API.put(`/defects/${defectId}/status`, {
        status: newStatus,
      });

      setMessage(response.data.message);
      fetchDefects();
    } catch (error) {
      console.error(error);
      setMessage(error.response?.data?.message || "Failed to update status");
    }
  };

  const handleAssignContractor = async (defectId, contractorId) => {
    if (!contractorId) return;

    try {
      const response = await API.put(`/defects/${defectId}/assign`, {
        assigned_to: Number(contractorId),
      });

      setMessage(response.data.message);
      fetchDefects();
    } catch (error) {
      console.error(error);
      setMessage(error.response?.data?.message || "Failed to assign contractor");
    }
  };

  return (
    <div>
      <h1 className="page-title">Manage Defects</h1>

      {message && <p className="status-message">{message}</p>}

      {defects.length === 0 ? (
        <div className="card">
          <p>No defects found.</p>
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
                      maxHeight: "250px",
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
              <p className="info-text"><strong>Current Status:</strong> {defect.status}</p>

              <p className="info-text">
                <strong>Assigned Contractor:</strong>{" "}
                {defect.assigned_to
                  ? contractors.find((c) => c.id === defect.assigned_to)?.name || `User ID ${defect.assigned_to}`
                  : "Not assigned"}
              </p>

              <div className="form-group" style={{ marginTop: "12px" }}>
                <label style={{ display: "block", marginBottom: "8px" }}>Update Status</label>
                <select
                  value={defect.status}
                  onChange={(e) => handleStatusChange(defect.id, e.target.value)}
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              <div className="form-group" style={{ marginTop: "12px" }}>
                <label style={{ display: "block", marginBottom: "8px" }}>Assign Contractor</label>
                <select
                  value={defect.assigned_to || ""}
                  onChange={(e) => handleAssignContractor(defect.id, e.target.value)}
                >
                  <option value="">Select contractor</option>
                  {contractors.map((contractor) => (
                    <option key={contractor.id} value={contractor.id}>
                      {contractor.name} ({contractor.email})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ManageDefects;