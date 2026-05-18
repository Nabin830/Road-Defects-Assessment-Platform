function ActionAlert({ type = "info", message }) {
  if (!message) return null;

  let className = "alert ";

  if (type === "success") {
    className += "alert-success";
  } else if (type === "error") {
    className += "alert-error";
  } else {
    className += "alert-info";
  }

  return <div className={className}>{message}</div>;
}

export default ActionAlert;