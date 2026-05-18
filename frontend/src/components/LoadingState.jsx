function LoadingState({ message = "Loading..." }) {
  return (
    <div className="card" style={{ textAlign: "center" }}>
      <h2 className="section-title">Please wait</h2>
      <p className="small-text">{message}</p>
    </div>
  );
}

export default LoadingState;