import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import StatusBadge from "../components/StatusBadge";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";
import ActionAlert from "../components/ActionAlert";

function ViewDefects() {
  const [defects, setDefects] = useState([]);
  const [usersMap, setUsersMap] = useState({});
  const [message, setMessage] = useState("Loading defects...");
  const [messageType, setMessageType] = useState("info");
  const [loading, setLoading] = useState(true);

  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [severityFilter, setSeverityFilter] = useState("");
  const [sortOption, setSortOption] = useState("newest");

  useEffect(() => {
    const loadData = async () => {
      try {
        const defectsResponse = await API.get("/defects");
        const defectList = Array.isArray(defectsResponse.data.defects)
          ? defectsResponse.data.defects
          : [];
        setDefects(defectList);

        if (defectList.length === 0) {
          setMessage("No road defects reported yet.");
          setMessageType("info");
        }

        const usersResponse = await API.get("/users");
        const users = Array.isArray(usersResponse.data.users)
          ? usersResponse.data.users
          : [];

        const map = {};
        users.forEach((user) => {
          map[user.id] = user;
        });
        setUsersMap(map);
      } catch (error) {
        console.error("Failed to load defects:", error);
        setMessage("Failed to load defects");
        setMessageType("error");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const getSeverityRank = (severity) => {
    const s = String(severity || "").trim().toLowerCase();
    if (s === "high") return 3;
    if (s === "medium") return 2;
    if (s === "low") return 1;
    return 0;
  };

  const getFilteredAndSortedDefects = () => {
    let result = [...defects];

    if (searchText.trim()) {
      const search = searchText.toLowerCase();
      result = result.filter((defect) => {
        const combined = `${defect?.title || ""} ${defect?.location || ""} ${defect?.defect_type || ""}`.toLowerCase();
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
    }

    if (sortOption === "oldest") {
      result.sort((a, b) => (Number(a?.id) || 0) - (Number(b?.id) || 0));
    }

    if (sortOption === "severity-high") {
      result.sort((a, b) => getSeverityRank(b?.severity) - getSeverityRank(a?.severity));
    }

    if (sortOption === "severity-low") {
      result.sort((a, b) => getSeverityRank(a?.severity) - getSeverityRank(b?.severity));
    }

    if (sortOption === "status-az") {
      result.sort((a, b) => String(a?.status || "").localeCompare(String(b?.status || "")));
    }

    return result;
  };

  const filteredDefects = getFilteredAndSortedDefects();

  return (
    <div>
      <h1 className="page-title">All Reported Road Defects</h1>

      <ActionAlert type={messageType} message={!loading ? message : ""} />

      <div className="card">
        <h2 className="section-title">Search, Filter, and Sort</h2>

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
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
            >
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
        <LoadingState message="Loading reported road defects..." />
      ) : defects.length === 0 ? (
        <EmptyState
          title="No Defects Found"
          message={message || "No road defects have been reported yet."}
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

              <p className="info-text">
                <strong>Description:</strong> {defect.description}
              </p>

              {defect.image && (
                <div style={{ margin: "12px 0" }}>
                  <img
                    src={`http://127.0.0.1:5000/uploads/${defect.image}`}
                    alt="Reported road defect"
                    className="preview-image"
                  />
                </div>
              )}

              <p className="info-text">
                <strong>Location:</strong> {defect.location}
              </p>
              <p className="info-text">
                <strong>Type:</strong> {defect.defect_type}
              </p>
              <p className="info-text">
                <strong>Severity:</strong> {defect.severity}
              </p>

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

export default ViewDefects;