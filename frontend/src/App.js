import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import "./App.css";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import WaterAnalysis from "./pages/WaterAnalysis";
import AnalysisHistory from "./pages/AnalysisHistory";
import WaterSources from "./pages/WaterSources";
import SensorReadings from "./pages/SensorReadings";
import Alerts from "./pages/Alerts";
import Reports from "./pages/Reports";
import UserManagement from "./pages/UserManagement";

function ProtectedRoutes() {
  const token = localStorage.getItem("jalaraksha_token");
  const location = useLocation();
  if (!token) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/sources" element={<WaterSources />} />
        <Route path="/readings" element={<SensorReadings />} />
        <Route path="/analysis" element={<WaterAnalysis />} />
        <Route path="/history" element={<AnalysisHistory />} />
        <Route path="/alerts" element={<Alerts />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/users" element={<UserManagement />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<ProtectedRoutes />} />
      </Routes>
    </BrowserRouter>
  );
}
