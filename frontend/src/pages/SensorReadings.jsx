import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { api } from "../services/api";
import { useLanguage } from "../contexts/LanguageContext";

const emptyForm = { source_id: "", ph: "", tds: "", turbidity: "", water_level: "", recorded_at: "" };

export default function SensorReadings({ user }) {
  const { language, t } = useLanguage();
  const [rows, setRows] = useState([]);
  const [sources, setSources] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [show, setShow] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const canManage = user?.role === "ADMIN" || user?.role === "OPERATOR";

  const load = useCallback(() => Promise.all([
    api(`/readings?page=${pagination.page}&limit=20`),
    api("/sources?limit=100"),
  ]).then(([readingsResponse, sourcesResponse]) => {
    setRows(readingsResponse.data);
    setPagination({ page: readingsResponse.pagination.page, totalPages: Math.max(1, readingsResponse.pagination.totalPages) });
    setSources(sourcesResponse.data);
    setError("");
  }).catch((requestError) => setError(requestError.message)), [pagination.page]);

  useEffect(() => { load(); }, [load]);

  const create = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      await api("/readings", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          source_id: Number(form.source_id),
          ph: form.ph || null,
          tds: form.tds || null,
          turbidity: form.turbidity || null,
          water_level: form.water_level || null,
        }),
      });
      setShow(false);
      setForm(emptyForm);
      setMessage(t("common.created"));
      await load();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <div>
      <section className="page-heading">
        <div><span className="eyebrow">{t("readings.eyebrow")}</span><h1>{t("readings.title")}</h1><p>{t("readings.description")}</p></div>
        {canManage && <button className="primary-button" onClick={() => setShow(true)}><Plus />{t("readings.record")}</button>}
      </section>
      {error && <div className="analysis-error" role="alert">{error}</div>}
      {message && <div className="success-message" role="status">{message}</div>}
      <section className="panel table-panel">
        {rows.length ? (
          <div className="table-scroll"><table><thead><tr><th>{t("readings.id")}</th><th>{t("readings.source")}</th><th>{t("readings.ph")}</th><th>{t("readings.tds")}</th><th>{t("readings.turbidity")}</th><th>{t("readings.waterLevel")}</th><th>{t("readings.recorded")}</th></tr></thead>
            <tbody>{rows.map((row) => <tr key={row.id}><td>#{row.id}</td><td>{row.source_name || row.source_id}</td><td>{row.ph ?? "—"}</td><td>{row.tds ?? "—"}</td><td>{row.turbidity ?? "—"}</td><td>{row.water_level ?? "—"}</td><td>{row.recorded_at ? new Date(row.recorded_at).toLocaleString(language === "te" ? "te-IN" : "en-IN") : "—"}</td></tr>)}</tbody>
          </table></div>
        ) : !error ? <div className="empty-state compact"><h3>{t("readings.empty")}</h3><p>{t("readings.emptyDescription")}</p></div> : null}
        <div className="table-pagination"><span>{t("common.page")} {pagination.page} {t("common.of")} {pagination.totalPages}</span><div><button disabled={pagination.page <= 1} onClick={() => setPagination((current) => ({ ...current, page: current.page - 1 }))}>{t("common.previous")}</button><button disabled={pagination.page >= pagination.totalPages} onClick={() => setPagination((current) => ({ ...current, page: current.page + 1 }))}>{t("common.next")}</button></div></div>
      </section>
      {show && <div className="modal-backdrop" onMouseDown={() => setShow(false)}>
        <form className="modal-card" onSubmit={create} onMouseDown={(event) => event.stopPropagation()}>
          <h2>{t("readings.addTitle")}</h2>
          <div className="form-grid">
            <label>{t("readings.source")}<select value={form.source_id} onChange={(event) => setForm({ ...form, source_id: event.target.value })} required><option value="">{t("readings.selectSource")}</option>{sources.map((source) => <option value={source.id} key={source.id}>{source.name}</option>)}</select></label>
            <label>{t("readings.ph")}<input type="number" step="any" value={form.ph} onChange={(event) => setForm({ ...form, ph: event.target.value })} /></label>
            <label>{t("readings.tds")}<input type="number" step="any" value={form.tds} onChange={(event) => setForm({ ...form, tds: event.target.value })} /></label>
            <label>{t("readings.turbidity")}<input type="number" step="any" value={form.turbidity} onChange={(event) => setForm({ ...form, turbidity: event.target.value })} /></label>
            <label>{t("readings.waterLevel")}<input type="number" step="any" value={form.water_level} onChange={(event) => setForm({ ...form, water_level: event.target.value })} /></label>
            <label>{t("readings.recordedAt")}<input type="datetime-local" value={form.recorded_at} onChange={(event) => setForm({ ...form, recorded_at: event.target.value })} /></label>
          </div>
          <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setShow(false)}>{t("common.cancel")}</button><button className="primary-button">{t("readings.save")}</button></div>
        </form>
      </div>}
    </div>
  );
}
