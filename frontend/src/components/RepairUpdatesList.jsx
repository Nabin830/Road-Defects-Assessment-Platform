import { useEffect, useState } from "react";
import API from "../services/api";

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
    <div style={{ marginTop: "12px" }}>
      <h4>Repair Updates</h4>

      {updates.length === 0 ? (
        <p>No repair updates yet.</p>
      ) : (
        updates.map((update) => (
          <div
            key={update.id}
            style={{
              border: "1px solid #ddd",
              padding: "10px",
              marginBottom: "8px",
              borderRadius: "6px",
            }}
          >
            <p><strong>Status:</strong> {update.repair_status}</p>
            <p><strong>Note:</strong> {update.update_note}</p>
            <p>
              <strong>Updated By:</strong>{" "}
              {usersMap[update.updated_by]
                ? usersMap[update.updated_by].name
                : `User ID ${update.updated_by}`}
            </p>
          </div>
        ))
      )}
    </div>
  );
}

export default RepairUpdatesList;