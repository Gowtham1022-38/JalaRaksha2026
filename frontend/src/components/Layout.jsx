import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Activity, Droplets, FileBarChart, FlaskConical, History,
  LayoutDashboard, ShieldAlert, Users, Waves, LogOut, Menu, X
} from "lucide-react";
import { useState } from "react";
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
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
  const pageTitles = {
    "/": t("nav.overview"),
    "/sources": t("nav.sources"),
    "/readings": t("nav.readings"),
    "/analysis": t("nav.analysis"),
    "/history": t("nav.history"),
    "/alerts": t("nav.alerts"),
    "/reports": t("nav.reports"),
    "/users": t("nav.users"),
  };
  const pageTitle = pageTitles[location.pathname] || t("nav.overview");
  const canViewAlerts = rolePermissions[user.role]?.includes("/alerts");

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenuOpen ? "mobile-open" : ""}`}>
        <div className="brand"><Droplets /><div><strong>JalaRaksha</strong><span>{t("brand.tagline")}</span></div></div>
        <nav>
          {visibleItems.map(({ to, key, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === "/"} title={t(key)} onClick={() => setMobileMenuOpen(false)} className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
              <Icon size={19} /><span>{t(key)}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer"><span>JalaRaksha2026</span><small>{t("nav.dashboard")}</small></div>
      </aside>
      {mobileMenuOpen && <button type="button" className="mobile-nav-backdrop" aria-label="Close navigation menu" onClick={() => setMobileMenuOpen(false)} />}
      <main className="workspace">
        <header className="topbar">
          <div className="mobile-brand">
            <button type="button" className="icon-button mobile-menu-toggle" aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
            <div className="brand"><Droplets /><div><strong>JalaRaksha</strong><span>{t("brand.tagline")}</span></div></div>
          </div>
          <div className="topbar-context"><span>{t("header.monitoring")}</span><strong>{pageTitle}</strong></div>
          <div className="topbar-actions">
            {canViewAlerts && <NavLink className="icon-button alert-shortcut" to="/alerts" aria-label={t("nav.alerts")} title={t("nav.alerts")}><ShieldAlert size={18} /></NavLink>}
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
