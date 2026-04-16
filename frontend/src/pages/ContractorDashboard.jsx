import { useEffect, useState } from "react";
import API from "../services/api";

function ContractorDashboard() {
  const [user, setUser] = useState(null);
  const [defects, setDefects] = useState([]);
  const [message, setMessage] = useState("");
  const [notes, setNotes] = useState({});

  const fetchAssignedDefects = async (contractorId) => {
    try {
      const response = await API.get(`/assigned-defects/${contractorId}`);
      const defectList = response.data.defects || [];
      setDefects(defectList);

      if (defectList.length === 0) {
        setMessage("No defects assigned to you yet.");
      } else {
        setMessage("");
      }
    } catch (error) {
      console.error("Error loading assigned defects:", error);
      setMessage("Failed to load assigned defects");
    }
  };

  useEffect(() => {
    const savedUser = JSON.parse(localStorage.getItem("user"));

    if (!savedUser) {
      setMessage("No logged-in contractor found.");
      return;
    }

    setUser(savedUser);
    fetchAssignedDefects(savedUser.id);
  }, []);

  const handleStatusChange = async (defectId, newStatus) => {
    try {
      const response = await API.put(`/defects/${defectId}/status`, {
        status: newStatus,
      });

      setMessage(response.data.message);

      if (user) {
        fetchAssignedDefects(user.id);
      }
    } catch (error) {
      console.error("Error updating defect status:", error);
      setMessage(error.response?.data?.message || "Failed to update defect status");
    }
  };

  const handleNoteChange = (defectId, value) => {
    setNotes((prev) => ({
      ...prev,
      [defectId]: value,
    }));
  };

  const handleAddRepairNote = async (defectId, repairStatus) => {
    try {
      const note = notes[defectId] || "";

      if (!note.trim()) {
        setMessage("Please enter a repair note first.");
        return;
      }

      const response = await API.post(`/defects/${defectId}/repair-updates`, {
        updated_by: user.id,
        update_note: note,
        repair_status: repairStatus,
      });

      setMessage(response.data.message);

      setNotes((prev) => ({
        ...prev,
        [defectId]: "",
      }));

      fetchAssignedDefects(user.id);
    } catch (error) {
      console.error(error);
      setMessage(error.response?.data?.message || "Failed to add repair note");
    }
  };

  return (
    <div>
      <h1 className="page-title">Contractor Dashboard</h1>

      {user && (
        <div className="card">
          <p className="info-text"><strong>Name:</strong> {user.name}</p>
          <p className="info-text"><strong>Email:</strong> {user.email}</p>
          <p className="info-text"><strong>Role:</strong> {user.role}</p>
          <p className="info-text"><strong>Contractor ID:</strong> {user.id}</p>
        </div>
      )}

      {message && <p className="status-message">{message}</p>}

      {defects.length > 0 ? (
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
              <p className="info-text"><strong>Assigned To:</strong> {defect.assigned_to}</p>
              <p className="info-text"><strong>Current Status:</strong> {defect.status}</p>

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
                <label style={{ display: "block", marginBottom: "8px" }}>Repair Note</label>
                <textarea
                  placeholder="Write repair update note"
                  value={notes[defect.id] || ""}
                  onChange={(e) => handleNoteChange(defect.id, e.target.value)}
                  style={{ width: "100%", minHeight: "80px" }}
                />
              </div>

              <button onClick={() => handleAddRepairNote(defect.id, defect.status)}>
                Add Repair Note
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="card">
          <p>{message || "No assigned defects found."}</p>
        </div>
      )}
    </div>
  );
}

export default ContractorDashboard;