import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import StatusBadge from "../components/StatusBadge";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";
import ActionAlert from "../components/ActionAlert";

function MyReports() {
  const savedUser = JSON.parse(localStorage.getItem("user"));
  const userId = savedUser?.id;

  const [defects, setDefects] = useState([]);
  const [usersMap, setUsersMap] = useState({});
  const [message, setMessage] = useState("Loading your reports...");
  const [messageType, setMessageType] = useState("info");
  const [loading, setLoading] = useState(true);

  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [severityFilter, setSeverityFilter] = useState("");
  const [sortOption, setSortOption] = useState("newest");

  useEffect(() => {
    if (!userId) return;

    API.get(`/my-defects/${userId}`)
      .then((response) => {
        const defectList = response.data.defects || [];
        setDefects(defectList);

        if (defectList.length === 0) {
          setMessage("You have not reported any road defects yet.");
          setMessageType("info");
        }
      })
      .catch((error) => {
        console.error(error);
        setMessage("Failed to load your reports");
        setMessageType("error");
      })
      .finally(() => {
        setLoading(false);
      });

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
  }, [userId]);

  const getSeverityRank = (severity) => {
    const s = String(severity || "").trim().toLowerCase();
    if (s === "high") return 3;
    if (s === "medium") return 2;
    if (s === "low") return 1;
    return 0;
  };

  const stats = useMemo(() => {
    const total = defects.length;
    const pending = defects.filter((d) => d.status === "Pending").length;
    const inProgress = defects.filter((d) => d.status === "In Progress").length;
    const completed = defects.filter((d) => d.status === "Completed").length;
    const highSeverity = defects.filter((d) => d.severity === "High").length;

    return { total, pending, inProgress, completed, highSeverity };
  }, [defects]);

  const filteredDefects = useMemo(() => {
    let result = [...defects];

    if (searchText.trim()) {
      const search = searchText.toLowerCase();
      result = result.filter((defect) => {
        const combined =
          `${defect?.title || ""} ${defect?.location || ""} ${defect?.defect_type || ""}`.toLowerCase();
        return combined.includes(search);
      });
    }

    if (statusFilter) {
      result = result.filter((defect) => defect?.status === statusFilter);
    }

    if (severityFilter) {
      result = result.filter((defect) => defect?.severity === severityFilter);
    }

    if (sortOption === "newest") {
      result.sort((a, b) => (Number(b?.id) || 0) - (Number(a?.id) || 0));
    } else if (sortOption === "oldest") {
      result.sort((a, b) => (Number(a?.id) || 0) - (Number(b?.id) || 0));
    } else if (sortOption === "severity-high") {
      result.sort((a, b) => getSeverityRank(b?.severity) - getSeverityRank(a?.severity));
    } else if (sortOption === "severity-low") {
      result.sort((a, b) => getSeverityRank(a?.severity) - getSeverityRank(b?.severity));
    } else if (sortOption === "status-az") {
      result.sort((a, b) => String(a?.status || "").localeCompare(String(b?.status || "")));
    }

    return result;
  }, [defects, searchText, statusFilter, severityFilter, sortOption]);

  return (
    <div>
      <h1 className="page-title">My Reported Defects</h1>

      <ActionAlert type={messageType} message={!loading ? message : ""} />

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

        <div className="stat-box">
          <div className="stat-label">High Severity</div>
          <div className="stat-value">{stats.highSeverity}</div>
        </div>
      </div>

      <div className="card">
        <h2 className="section-title">Search, Filter, and Sort My Reports</h2>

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
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div className="form-group">
            <select value={severityFilter} onChange={(e) => setSeverityFilter(e.target.value)}>
              <option value="">All Severities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          <div className="form-group">
            <select value={sortOption} onChange={(e) => setSortOption(e.target.value)}>
              <option value="newest">Sort: Newest First</option>
              <option value="oldest">Sort: Oldest First</option>
              <option value="severity-high">Sort: Severity High to Low</option>
              <option value="severity-low">Sort: Severity Low to High</option>
              <option value="status-az">Sort: Status A-Z</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => {
              setSearchText("");
              setStatusFilter("");
              setSeverityFilter("");
              setSortOption("newest");
            }}
          >
            Clear Filters
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingState message="Loading your reported defects..." />
      ) : defects.length === 0 ? (
        <EmptyState
          title="No Reports Yet"
          message={message || "You have not reported any road defects yet."}
        />
      ) : filteredDefects.length === 0 ? (
        <EmptyState
          title="No Matching Reports"
          message="No reports match your current search, filter, or sort settings."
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
              <p className="info-text"><strong>Type:</strong> {defect.defect_type}</p>
              <p className="info-text"><strong>Severity:</strong> {defect.severity}</p>

              <div className="info-text">
                <strong>Status:</strong><br />
                <StatusBadge status={defect.status} />
              </div>

              <p className="info-text">
                <strong>Assigned To:</strong>{" "}
                {defect.assigned_to
                  ? usersMap[defect.assigned_to]?.name || `User ID ${defect.assigned_to}`
                  : "Not assigned"}
              </p>

              <div style={{ marginTop: "16px" }}>
                <Link to={`/defects/${defect.id}`}>
                  <button type="button">View Full Details</button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyReports;