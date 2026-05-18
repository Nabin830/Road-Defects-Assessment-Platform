import { BrowserRouter as Router, Routes, Route, Link, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import ReportDefect from "./pages/ReportDefect";
import ViewDefects from "./pages/ViewDefects";
import MyReports from "./pages/MyReports";
import ManageDefects from "./pages/ManageDefects";
import ContractorDashboard from "./pages/ContractorDashboard";
import Unauthorized from "./pages/Unauthorized";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import ContractorRoute from "./components/ContractorRoute";
import DefectDetails from "./pages/DefectDetails";

function AppContent() {
  const location = useLocation();
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user")));

  useEffect(() => {
    const savedUser = JSON.parse(localStorage.getItem("user"));
    setUser(savedUser);
  }, [location]);

  return (
    <div className="container">
      <nav className="navbar">
        <Link to="/">Home</Link>
        {!user && <Link to="/login">Login</Link>}
        {!user && <Link to="/register">Register</Link>}
        {user && <Link to="/dashboard">Dashboard</Link>}
        {user && <Link to="/report-defect">Report Defect</Link>}
        {user && <Link to="/view-defects">View Defects</Link>}
        {user && <Link to="/my-reports">My Reports</Link>}
        {user?.role === "admin" && <Link to="/manage-defects">Manage Defects</Link>}
        {user?.role === "contractor" && <Link to="/contractor-dashboard">Contractor Dashboard</Link>}
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/report-defect"
          element={
            <ProtectedRoute>
              <ReportDefect />
            </ProtectedRoute>
          }
        />

        <Route
          path="/view-defects"
          element={
            <ProtectedRoute>
              <ViewDefects />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-reports"
          element={
            <ProtectedRoute>
              <MyReports />
            </ProtectedRoute>
          }
        />

        <Route
          path="/manage-defects"
          element={
            <AdminRoute>
              <ManageDefects />
            </AdminRoute>
          }
        />

        <Route
          path="/contractor-dashboard"
          element={
            <ContractorRoute>
              <ContractorDashboard />
            </ContractorRoute>
          }
        />
        <Route
  path="/defects/:id"
  element={
    <ProtectedRoute>
      <DefectDetails />
    </ProtectedRoute>
  }
/>
      </Routes>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;