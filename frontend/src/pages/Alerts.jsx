import { useCallback, useEffect, useState } from "react";
import { api } from "../services/api";
import { useLanguage } from "../contexts/LanguageContext";

const alertStatuses = ["OPEN", "ACKNOWLEDGED", "IN_PROGRESS", "RESOLVED", "CLOSED"];

export default function Alerts() {
  const { t } = useLanguage();
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(() => api("/alerts")
    .then((response) => setRows(response.data))
    .catch((requestError) => setError(requestError.message)), []);

  useEffect(() => { load(); }, [load]);

  const update = async (row, status) => {
    setError("");
    setMessage("");
    try {
      await api(`/alerts/${row.id}`, { method: "PATCH", body: JSON.stringify({ status }) });
      setMessage(t("common.updated"));
      await load();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <div>
      <section className="page-heading"><div><span className="eyebrow">{t("alerts.eyebrow")}</span><h1>{t("alerts.title")}</h1><p>{t("alerts.description")}</p></div></section>
      {error && <div className="analysis-error" role="alert">{error}</div>}
      {message && <div className="success-message" role="status">{message}</div>}
      <section className="panel table-panel">
        {rows.length ? (
          <div className="table-scroll"><table><thead><tr><th>{t("readings.id")}</th><th>{t("readings.source")}</th><th>{t("alerts.severity")}</th><th>{t("alerts.status")}</th><th>{t("sources.name")}</th><th>{t("alerts.action")}</th></tr></thead>
            <tbody>{rows.map((row) => <tr key={row.id}><td>#{row.id}</td><td>{row.source_name || row.source_id}</td><td><span className={`status-badge ${String(row.severity || "UNKNOWN").toLowerCase()}`}>{t(`status.${row.severity || "UNKNOWN"}`)}</span></td><td><span className={`status-badge ${String(row.status || "UNKNOWN").toLowerCase()}`}>{t(`status.${row.status || "UNKNOWN"}`)}</span></td><td>{row.title}</td><td><select value={row.status} onChange={(event) => update(row, event.target.value)} aria-label={`${t("alerts.status")} ${row.id}`}>{alertStatuses.map((status) => <option key={status} value={status}>{t(`status.${status}`)}</option>)}</select></td></tr>)}</tbody>
          </table></div>
        ) : !error ? <div className="empty-state compact"><h3>{t("alerts.empty")}</h3><p>{t("alerts.emptyDescription")}</p></div> : null}
      </section>
    </div>
  );
}
