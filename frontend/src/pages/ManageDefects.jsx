import { useEffect, useMemo, useState } from "react";
import API from "../services/api";
import StatusBadge from "../components/StatusBadge";
import RecentActivity from "../components/RecentActivity";
import AdminAnalyticsCharts from "../components/AdminAnalyticsCharts";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";
import ActionAlert from "../components/ActionAlert";

function ManageDefects() {
  const [defects, setDefects] = useState([]);
  const [contractors, setContractors] = useState([]);
  const [usersMap, setUsersMap] = useState({});
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");
  const [loading, setLoading] = useState(true);

  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [severityFilter, setSeverityFilter] = useState("");
  const [assignmentFilter, setAssignmentFilter] = useState("");

  const fetchDefects = async () => {
    try {
      const response = await API.get("/defects");
      setDefects(response.data.defects || []);
    } catch (error) {
      console.error(error);
      setMessage("Failed to load defects");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  const fetchContractors = async () => {
    try {
      const response = await API.get("/contractors");
      setContractors(response.data.contractors || []);
    } catch (error) {
      console.error(error);
      setMessage("Failed to load contractors");
      setMessageType("error");
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await API.get("/users");
      const map = {};
      (response.data.users || []).forEach((user) => {
        map[user.id] = user;
      });
      setUsersMap(map);
    } catch (error) {
      console.error("Failed to load users:", error);
    }
  };

  useEffect(() => {
    fetchDefects();
    fetchContractors();
    fetchUsers();
  }, []);

  const handleStatusChange = async (defectId, newStatus) => {
    try {
      const response = await API.put(`/defects/${defectId}/status`, {
        status: newStatus,
      });

      setMessage(response.data.message);
      setMessageType("success");
      fetchDefects();
    } catch (error) {
      console.error(error);
      setMessage(error.response?.data?.message || "Failed to update status");
      setMessageType("error");
    }
  };

  const handleAssignContractor = async (defectId, contractorId) => {
    if (!contractorId) return;

    try {
      const response = await API.put(`/defects/${defectId}/assign`, {
        assigned_to: Number(contractorId),
      });

      setMessage(response.data.message);
      setMessageType("success");
      fetchDefects();
    } catch (error) {
      console.error(error);
      setMessage(error.response?.data?.message || "Failed to assign contractor");
      setMessageType("error");
    }
  };

  const stats = useMemo(() => {
    const total = defects.length;
    const pending = defects.filter((d) => d.status === "Pending").length;
    const inProgress = defects.filter((d) => d.status === "In Progress").length;
    const completed = defects.filter((d) => d.status === "Completed").length;
    const highSeverity = defects.filter((d) => d.severity === "High").length;
    const assigned = defects.filter((d) => d.assigned_to).length;

    return {
      total,
      pending,
      inProgress,
      completed,
      highSeverity,
      assigned,
      contractors: contractors.length,
    };
  }, [defects, contractors]);

  const filteredDefects = useMemo(() => {
    return defects.filter((defect) => {
      const combinedText =
        `${defect.title} ${defect.location} ${defect.defect_type}`.toLowerCase();

      const matchesSearch =
        !searchText || combinedText.includes(searchText.toLowerCase());

      const matchesStatus =
        !statusFilter || defect.status === statusFilter;

      const matchesSeverity =
        !severityFilter || defect.severity === severityFilter;

      const matchesAssignment =
        !assignmentFilter ||
        (assignmentFilter === "assigned" && defect.assigned_to) ||
        (assignmentFilter === "unassigned" && !defect.assigned_to);

      return (
        matchesSearch &&
        matchesStatus &&
        matchesSeverity &&
        matchesAssignment
      );
    });
  }, [defects, searchText, statusFilter, severityFilter, assignmentFilter]);

  return (
    <div>
      <h1 className="page-title">Admin Analytics & Defect Management</h1>

      <ActionAlert type={messageType} message={message} />

      <div className="dashboard-stats">
        <div className="stat-box">
          <div className="stat-label">Total Defects</div>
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

        <div className="stat-box">
          <div className="stat-label">High Severity</div>
          <div className="stat-value">{stats.highSeverity}</div>
        </div>

        <div className="stat-box">
          <div className="stat-label">Assigned Defects</div>
          <div className="stat-value">{stats.assigned}</div>
        </div>

        <div className="stat-box">
          <div className="stat-label">Available Contractors</div>
          <div className="stat-value">{stats.contractors}</div>
        </div>
      </div>

      <AdminAnalyticsCharts defects={defects} />

      <RecentActivity usersMap={usersMap} limit={5} />

      <div className="card">
        <h2 className="section-title">Search and Filter Defects</h2>

        <div className="grid">
          <div className="form-group">
            <input
              type="text"
              placeholder="Search by title, location, or defect type"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </div>

          <div className="form-group">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div className="form-group">
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
            >
              <option value="">All Severities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          <div className="form-group">
            <select
              value={assignmentFilter}
              onChange={(e) => setAssignmentFilter(e.target.value)}
            >
              <option value="">All Assignment States</option>
              <option value="assigned">Assigned</option>
              <option value="unassigned">Unassigned</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => {
              setSearchText("");
              setStatusFilter("");
              setSeverityFilter("");
              setAssignmentFilter("");
            }}
          >
            Clear Filters
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingState message="Loading defect management data..." />
      ) : defects.length === 0 ? (
        <EmptyState
          title="No Defects Available"
          message="There are currently no reported road defects in the system."
        />
      ) : filteredDefects.length === 0 ? (
        <EmptyState
          title="No Matching Defects"
          message="No defects match your current search, filter, or sort settings."
        />
      ) : (
        <div className="grid">
          {filteredDefects.map((defect) => (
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

              <div className="info-text">
                <strong>Current Status:</strong><br />
                <StatusBadge status={defect.status} />
              </div>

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