import { useEffect, useState } from "react";
import { Activity, AlertTriangle, CheckCircle2, Waves } from "lucide-react";
import { api } from "../services/api";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/dashboard").then((response) => setData(response.data)).catch((err) => setError(err.message));
  }, []);

  if (error) return <div className="empty-state"><h2>Dashboard unavailable</h2><p>{error}</p></div>;
  if (!data) return <div className="skeleton-grid">{[1,2,3,4].map((n) => <div className="skeleton-card" key={n} />)}</div>;

  const cards = [
    { label: "Water Sources", value: data.total_sources, icon: Waves, tone: "blue" },
    { label: "Sensor Readings", value: data.total_readings, icon: Activity, tone: "purple" },
    { label: "Within Range", value: data.normal, icon: CheckCircle2, tone: "green" },
    { label: "Critical", value: data.critical, icon: AlertTriangle, tone: "red" },
  ];

  return (
    <div>
      <section className="page-heading"><div><span className="eyebrow">Water monitoring system</span><h1>System overview</h1><p>Live status from JalaRaksha database records.</p></div></section>
      <section className="stats-grid">
        {cards.map(({ label, value, icon: Icon, tone }) => (
          <article className="stat-card" key={label}><div className={`stat-icon ${tone}`}><Icon /></div><span>{label}</span><strong>{value}</strong></article>
        ))}
      </section>
      <section className="dashboard-grid">
        <article className="panel">
          <div className="panel-heading"><div><h3>Analysis distribution</h3><p>{data.total_analyses} total records</p></div></div>
          <div className="status-bars">
            {[["Normal", data.normal, "green"], ["Warning", data.warning, "yellow"], ["Critical", data.critical, "red"], ["Unknown", data.unknown, "gray"]].map(([label, value, tone]) => (
              <div className="status-row" key={label}><span>{label}</span><div><i className={tone} style={{ width: `${data.total_analyses ? Math.max(4, value / data.total_analyses * 100) : 0}%` }} /></div><strong>{value}</strong></div>
            ))}
          </div>
        </article>
        <article className="panel">
          <div className="panel-heading"><div><h3>Alert status</h3><p>Active operational alerts</p></div></div>
          <div className="alert-counter"><AlertTriangle /><strong>{data.open_alerts}</strong><span>Open / active alerts</span></div>
        </article>
      </section>
      <section className="panel table-panel">
        <div className="panel-heading"><div><h3>Recent analysis</h3><p>Latest database-backed records</p></div></div>
        {data.recent_analyses?.length ? (
          <div className="table-scroll"><table><thead><tr><th>ID</th><th>Source</th><th>Status</th><th>Analyzed</th></tr></thead><tbody>
            {data.recent_analyses.map((row) => <tr key={row.id}><td>#{row.id}</td><td>{row.source_name || `Source ${row.source_id}`}</td><td><span className={`status-badge ${String(row.overall_status).toLowerCase()}`}>{row.overall_status}</span></td><td>{new Date(row.analyzed_at).toLocaleString()}</td></tr>)}
          </tbody></table></div>
        ) : <div className="empty-state compact"><h3>No analysis records</h3><p>Run a water analysis to populate this list.</p></div>}
      </section>
    </div>
  );
}
