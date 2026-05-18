import { useEffect, useMemo, useState } from "react";
import API from "../services/api";
import StatusBadge from "./StatusBadge";

function RecentActivity({ usersMap = {}, limit = 6 }) {
  const [defects, setDefects] = useState([]);
  const [allUpdates, setAllUpdates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadActivity() {
      try {
        const defectsResponse = await API.get("/defects");
        const defectList = defectsResponse.data.defects || [];

        if (!isMounted) return;
        setDefects(defectList);

        const updateRequests = defectList.map((defect) =>
          API.get(`/defects/${defect.id}/repair-updates`)
            .then((res) => ({
              defectId: defect.id,
              defectTitle: defect.title,
              updates: res.data.repair_updates || [],
            }))
            .catch(() => ({
              defectId: defect.id,
              defectTitle: defect.title,
              updates: [],
            }))
        );

        const updateResults = await Promise.all(updateRequests);

        const flatUpdates = updateResults.flatMap((item) =>
          item.updates.map((update) => ({
            ...update,
            defectTitle: item.defectTitle,
          }))
        );

        if (!isMounted) return;
        setAllUpdates(flatUpdates);
      } catch (error) {
        console.error("Failed to load recent activity:", error);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadActivity();

    return () => {
      isMounted = false;
    };
  }, []);

  const recentItems = useMemo(() => {
    const statusActivities = defects.map((defect) => ({
      type: "status",
      id: `status-${defect.id}`,
      title: defect.title,
      status: defect.status,
      assigned_to: defect.assigned_to,
      reported_by: defect.reported_by,
    }));

    const repairActivities = allUpdates.map((update) => ({
      type: "repair",
      id: `repair-${update.id}`,
      title: update.defectTitle,
      status: update.repair_status,
      note: update.update_note,
      updated_by: update.updated_by,
    }));

    return [...repairActivities, ...statusActivities].slice(0, limit);
  }, [defects, allUpdates, limit]);

  return (
    <div className="card">
      <h2 className="section-title">Recent Activity</h2>

      {loading ? (
        <p>Loading recent activity...</p>
      ) : recentItems.length === 0 ? (
        <p>No recent activity available yet.</p>
      ) : (
        <div className="timeline">
          {recentItems.map((item) => (
            <div key={item.id} className="timeline-item">
              <p className="info-text">
                <strong>Defect:</strong> {item.title}
              </p>

              <StatusBadge status={item.status} />

              {item.type === "repair" ? (
                <>
                  <p className="timeline-note">
                    <strong>Repair Note:</strong> {item.note}
                  </p>
                  <p className="timeline-meta">
                    Updated by:{" "}
                    {usersMap[item.updated_by]
                      ? usersMap[item.updated_by].name
                      : `User ID ${item.updated_by}`}
                  </p>
                </>
              ) : (
                <p className="timeline-meta">
                  Assigned to:{" "}
                  {item.assigned_to
                    ? usersMap[item.assigned_to]?.name || `User ID ${item.assigned_to}`
                    : "Not assigned"}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default RecentActivity;