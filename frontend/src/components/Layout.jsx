import { NavLink, useNavigate } from "react-router-dom";
import {
  Activity, Bell, Droplets, FileBarChart, FlaskConical, History,
  LayoutDashboard, ShieldAlert, Users, Waves, LogOut
} from "lucide-react";

const items = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/sources", label: "Water Sources", icon: Waves },
  { to: "/readings", label: "Sensor Readings", icon: Activity },
  { to: "/analysis", label: "Water Analysis", icon: FlaskConical },
  { to: "/history", label: "Analysis History", icon: History },
  { to: "/alerts", label: "Alerts & Issues", icon: ShieldAlert },
  { to: "/reports", label: "Reports", icon: FileBarChart },
];

export default function Layout({ children }) {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("jalaraksha_user") || "{}");
  const logout = () => {
    localStorage.removeItem("jalaraksha_token");
    localStorage.removeItem("jalaraksha_user");
    navigate("/login");
  };
  const visibleItems = user.role === "ADMIN"
    ? [...items, { to: "/users", label: "User Management", icon: Users }]
    : items;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><Droplets /><div><strong>JalaRaksha</strong><span>Water Intelligence</span></div></div>
        <nav>
          {visibleItems.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
              <Icon size={19} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer"><span>JalaRaksha2026</span><small>v1.0</small></div>
      </aside>
      <main className="workspace">
        <header className="topbar">
          <span>Water quality monitoring</span>
          <div className="topbar-actions">
            <button type="button" className="icon-button" aria-label="Notifications"><Bell size={18} /></button>
            <div className="profile"><div className="avatar">{(user.name || "User").slice(0, 2).toUpperCase()}</div><div><strong>{user.name || "User"}</strong><small>{user.role || "VIEWER"}</small></div></div>
            <button type="button" className="icon-button" onClick={logout} aria-label="Logout"><LogOut size={18} /></button>
          </div>
        </header>
        <div className="page-content">{children}</div>
      </main>
    </div>
  );
}
