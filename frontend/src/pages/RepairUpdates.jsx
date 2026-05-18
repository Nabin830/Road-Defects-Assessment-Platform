import { useEffect, useState } from "react";
import API from "../services/api";
import StatusBadge from "./StatusBadge";

function RepairUpdatesList({ defectId, usersMap = {} }) {
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!defectId) return;

    API.get(`/defects/${defectId}/repair-updates`)
      .then((response) => {
        setUpdates(response.data.repair_updates || []);
      })
      .catch((error) => {
        console.error("Failed to load repair updates:", error);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [defectId]);

  if (loading) {
    return <p>Loading repair updates...</p>;
  }

  return (
    <div style={{ marginTop: "16px" }}>
      <h4 className="section-title">Repair Timeline</h4>
      

      {updates.length === 0 ? (
        <p>No repair updates yet.</p>
      ) : (
        <div className="timeline">
          {updates.map((update) => (
            <div key={update.id} className="timeline-item">
              <StatusBadge status={update.repair_status} />
              <p className="timeline-note">
                <strong>Note:</strong> {update.update_note}
              </p>
              <p className="timeline-meta">
                Updated by:{" "}
                {usersMap[update.updated_by]
                  ? usersMap[update.updated_by].name
                  : `User ID ${update.updated_by}`}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default RepairUpdatesList;