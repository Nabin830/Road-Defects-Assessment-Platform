function EmptyState({ title = "No Data Found", message = "There is nothing to display right now." }) {
  return (
    <div className="card" style={{ textAlign: "center" }}>
      <h2 className="section-title">{title}</h2>
      <p className="small-text">{message}</p>
    </div>
  );
}

export default EmptyState;