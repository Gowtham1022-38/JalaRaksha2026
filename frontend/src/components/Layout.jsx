import { NavLink, useNavigate } from "react-router-dom";
import {
  Activity, Droplets, FileBarChart, FlaskConical, History,
  LayoutDashboard, ShieldAlert, Users, Waves, LogOut
} from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";
import { rolePermissions } from "../utils/permissions";

const items = [
  { to: "/", key: "nav.overview", icon: LayoutDashboard },
  { to: "/sources", key: "nav.sources", icon: Waves },
  { to: "/readings", key: "nav.readings", icon: Activity },
  { to: "/analysis", key: "nav.analysis", icon: FlaskConical },
  { to: "/history", key: "nav.history", icon: History },
  { to: "/alerts", key: "nav.alerts", icon: ShieldAlert },
  { to: "/reports", key: "nav.reports", icon: FileBarChart },
];

export default function Layout({ children, user }) {
  const navigate = useNavigate();
  const { language, setLanguage, t } = useLanguage();
  const logout = () => {
    localStorage.removeItem("jalaraksha_token");
    localStorage.removeItem("jalaraksha_user");
    navigate("/login");
  };
  const visibleItems = items.filter(({ to }) => (
    to === "/" || rolePermissions[user.role]?.includes(to)
  ));
  if (user.role === "ADMIN") {
    visibleItems.push({ to: "/users", key: "nav.users", icon: Users });
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><Droplets /><div><strong>JalaRaksha</strong><span>{t("brand.tagline")}</span></div></div>
        <nav>
          {visibleItems.map(({ to, key, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === "/"} title={t(key)} className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
              <Icon size={19} /><span>{t(key)}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer"><span>JalaRaksha2026</span><small>{t("nav.dashboard")}</small></div>
      </aside>
      <main className="workspace">
        <header className="topbar">
          <span>{t("header.monitoring")}</span>
          <div className="topbar-actions">
            <label className="language-control"><span>{t("header.language")}</span><select value={language} onChange={(event) => setLanguage(event.target.value)} aria-label={t("header.language")}><option value="en">English</option><option value="te">తెలుగు</option></select></label>
            <div className="profile"><div className="avatar">{(user.name || "User").slice(0, 2).toUpperCase()}</div><div><strong>{user.name || "User"}</strong><small>{t(`role.${user.role}`)}</small></div></div>
            <button type="button" className="icon-button" onClick={logout} aria-label={t("header.logout")} title={t("header.logout")}><LogOut size={18} /></button>
          </div>
        </header>
        <div className="page-content">{children}</div>
      </main>
    </div>
  );
}
