function StatusBadge({ status }) {
  let className = "status-badge ";

  if (status === "Pending") {
    className += "status-pending";
  } else if (status === "In Progress") {
    className += "status-progress";
  } else if (status === "Completed") {
    className += "status-completed";
  } else {
    className += "status-pending";
  }

  return <span className={className}>{status}</span>;
}

export default StatusBadge;