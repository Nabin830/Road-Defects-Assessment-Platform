import { Navigate } from "react-router-dom";

function ContractorRoute({ children }) {
  const user = JSON.parse(localStorage.getItem("user"));

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== "contractor") {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}

export default ContractorRoute;