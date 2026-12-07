import { useEffect, useState } from "react";
import { Activity, AlertTriangle, Bell, CheckCircle2, FileBarChart, Waves } from "lucide-react";
import { api } from "../services/api";
import { useLanguage } from "../contexts/LanguageContext";

export default function Dashboard({ user }) {
  const { language, t } = useLanguage();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/dashboard").then((response) => setData(response.data)).catch((err) => setError(err.message));
  }, []);

  if (error) return <div className="empty-state"><h2>{t("state.unavailable")}</h2><p>{error}</p></div>;
  if (!data) return <div className="skeleton-grid">{[1,2,3,4].map((n) => <div className="skeleton-card" key={n} />)}</div>;

  const cards = user.role === "REVIEWER"
    ? [
      { label: t("dashboard.analyses"), value: data.total_analyses, icon: FileBarChart, tone: "blue" },
      { label: t("dashboard.activeAlertsStat"), value: data.open_alerts, icon: Bell, tone: "red" },
    ]
    : user.role === "VIEWER"
      ? [
        { label: t("dashboard.sources"), value: data.total_sources, icon: Waves, tone: "blue" },
        { label: t("dashboard.readings"), value: data.total_readings, icon: Activity, tone: "purple" },
        { label: t("dashboard.analyses"), value: data.total_analyses, icon: FileBarChart, tone: "green" },
        { label: t("dashboard.withinRange"), value: data.normal, icon: CheckCircle2, tone: "teal" },
      ]
      : [
        { label: t("dashboard.sources"), value: data.total_sources, icon: Waves, tone: "blue" },
        { label: t("dashboard.readings"), value: data.total_readings, icon: Activity, tone: "purple" },
        { label: t("dashboard.withinRange"), value: data.normal, icon: CheckCircle2, tone: "green" },
        { label: t("dashboard.critical"), value: data.critical, icon: AlertTriangle, tone: "red" },
      ];

  return (
    <div>
      <section className="page-heading"><div><span className="eyebrow">{t("dashboard.eyebrow")}</span><h1>{t(`dashboard.${user.role}`)}</h1><p>{t("dashboard.description")}</p></div></section>
      <section className="stats-grid">
        {cards.map(({ label, value, icon: Icon, tone }) => (
          <article className="stat-card" key={label}><div className={`stat-icon ${tone}`}><Icon /></div><span>{label}</span><strong>{value}</strong></article>
        ))}
      </section>
      <section className={`dashboard-grid ${user.role === "VIEWER" ? "viewer-dashboard-grid" : ""}`}>
        <article className="panel">
          <div className="panel-heading"><div><h3>{t("dashboard.distribution")}</h3><p>{data.total_analyses} {t("dashboard.totalRecords")}</p></div></div>
          <div className="status-bars">
            {[[t("history.withinRange"), data.normal, "green"], [t("history.warning"), data.warning, "yellow"], [t("history.critical"), data.critical, "red"], [t("history.unknown"), data.unknown, "gray"]].map(([label, value, tone]) => (
              <div className="status-row" key={label}><span>{label}</span><div><i className={tone} style={{ width: `${data.total_analyses ? Math.max(4, value / data.total_analyses * 100) : 0}%` }} /></div><strong>{value}</strong></div>
            ))}
          </div>
        </article>
        {user.role !== "VIEWER" && <article className="panel">
          <div className="panel-heading"><div><h3>{t("dashboard.alertStatus")}</h3><p>{t("dashboard.activeAlerts")}</p></div></div>
          <div className="alert-counter"><AlertTriangle /><strong>{data.open_alerts}</strong><span>{t("dashboard.openActive")}</span></div>
        </article>}
      </section>
      <section className="panel table-panel">
        <div className="panel-heading"><div><h3>{t("dashboard.recentAnalysis")}</h3><p>{t("dashboard.databaseRecords")}</p></div></div>
        {data.recent_analyses?.length ? (
          <div className="table-scroll"><table><thead><tr><th>{t("readings.id")}</th><th>{t("readings.source")}</th><th>{t("history.status")}</th><th>{t("history.analyzedAt")}</th></tr></thead><tbody>
            {data.recent_analyses.map((row) => <tr key={row.id}><td>#{row.id}</td><td>{row.source_name || `${t("dashboard.sourceFallback")} ${row.source_id}`}</td><td><span className={`status-badge ${String(row.overall_status).toLowerCase()}`}>{t(`status.${row.overall_status}`)}</span></td><td>{new Date(row.analyzed_at).toLocaleString(language === "te" ? "te-IN" : "en-IN")}</td></tr>)}
          </tbody></table></div>
        ) : <div className="empty-state compact"><h3>{t("dashboard.noAnalyses")}</h3><p>{t("dashboard.runAnalysis")}</p></div>}
      </section>
    </div>
  );
}
