import { useEffect, useState } from "react";
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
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
import { api } from "./services/api";
import { LanguageProvider, useLanguage } from "./contexts/LanguageContext";
import { rolePermissions } from "./utils/permissions";

function AccessDenied() {
  const { t } = useLanguage();
  return (
    <div className="access-denied">
      <h1>{t("state.accessDenied")}</h1>
      <p>{t("state.noPermission")}</p>
      <Link className="primary-button" to="/">{t("state.goDashboard")}</Link>
    </div>
  );
}

function RoleRoute({ user, path, children }) {
  return rolePermissions[user.role]?.includes(path)
    ? children
    : <AccessDenied />;
}

function ProtectedRoutes() {
  const token = localStorage.getItem("jalaraksha_token");
  const location = useLocation();
  const { t } = useLanguage();
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(Boolean(token));

  useEffect(() => {
    if (!token) {
      setChecking(false);
      return;
    }

    let active = true;
    api("/auth/me")
      .then((response) => {
        if (!active) return;
        setUser(response.user);
        localStorage.setItem("jalaraksha_user", JSON.stringify(response.user));
      })
      .catch(() => {
        localStorage.removeItem("jalaraksha_token");
        localStorage.removeItem("jalaraksha_user");
      })
      .finally(() => {
        if (active) setChecking(false);
      });

    return () => { active = false; };
  }, [token]);

  if (!token) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (checking) return <div className="route-loading">{t("state.loading")}</div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  return (
    <Layout user={user}>
      <Routes>
        <Route path="/" element={<Dashboard user={user} />} />
        <Route path="/sources" element={<RoleRoute user={user} path="/sources"><WaterSources user={user} /></RoleRoute>} />
        <Route path="/readings" element={<RoleRoute user={user} path="/readings"><SensorReadings user={user} /></RoleRoute>} />
        <Route path="/analysis" element={<RoleRoute user={user} path="/analysis"><WaterAnalysis /></RoleRoute>} />
        <Route path="/history" element={<RoleRoute user={user} path="/history"><AnalysisHistory /></RoleRoute>} />
        <Route path="/alerts" element={<RoleRoute user={user} path="/alerts"><Alerts /></RoleRoute>} />
        <Route path="/reports" element={<RoleRoute user={user} path="/reports"><Reports /></RoleRoute>} />
        <Route path="/users" element={<RoleRoute user={user} path="/users"><UserManagement /></RoleRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<ProtectedRoutes />} />
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  );
}
