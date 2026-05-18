import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

function AdminAnalyticsCharts({ defects }) {
  const statusData = [
    {
      name: "Pending",
      value: defects.filter((d) => d.status === "Pending").length,
    },
    {
      name: "In Progress",
      value: defects.filter((d) => d.status === "In Progress").length,
    },
    {
      name: "Completed",
      value: defects.filter((d) => d.status === "Completed").length,
    },
  ];

  const severityData = [
    {
      name: "Low",
      value: defects.filter((d) => d.severity === "Low").length,
    },
    {
      name: "Medium",
      value: defects.filter((d) => d.severity === "Medium").length,
    },
    {
      name: "High",
      value: defects.filter((d) => d.severity === "High").length,
    },
  ];

  const assignmentData = [
    {
      name: "Assigned",
      value: defects.filter((d) => d.assigned_to).length,
    },
    {
      name: "Unassigned",
      value: defects.filter((d) => !d.assigned_to).length,
    },
  ];

  const pieColors = ["#38bdf8", "#f59e0b", "#22c55e", "#7c3aed"];

  return (
    <div className="grid" style={{ marginBottom: "20px" }}>
      <div className="card">
        <h2 className="section-title">Defects by Status</h2>
        <div style={{ width: "100%", height: 320 }}>
          <ResponsiveContainer>
            <BarChart data={statusData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="name" stroke="#cbd5e1" />
              <YAxis stroke="#cbd5e1" />
              <Tooltip />
              <Bar dataKey="value" fill="#38bdf8" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <h2 className="section-title">Defects by Severity</h2>
        <div style={{ width: "100%", height: 320 }}>
          <ResponsiveContainer>
            <BarChart data={severityData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="name" stroke="#cbd5e1" />
              <YAxis stroke="#cbd5e1" />
              <Tooltip />
              <Bar dataKey="value" fill="#f59e0b" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <h2 className="section-title">Assignment Overview</h2>
        <div style={{ width: "100%", height: 320 }}>
          <ResponsiveContainer>
            <PieChart>
              <Pie
                data={assignmentData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label
              >
                {assignmentData.map((entry, index) => (
                  <Cell key={entry.name} fill={pieColors[index % pieColors.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export default AdminAnalyticsCharts;