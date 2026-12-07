import { useCallback, useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";
import { api } from "../services/api";
import { useLanguage } from "../contexts/LanguageContext";

const emptyForm = { name: "", type: "", location: "", latitude: "", longitude: "" };

export default function WaterSources({ user }) {
  const { language, t } = useLanguage();
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [show, setShow] = useState(false);
  const canManage = user?.role === "ADMIN" || user?.role === "OPERATOR";

  const load = useCallback(() => api(`/sources?search=${encodeURIComponent(search)}&page=${pagination.page}&limit=20`)
    .then((response) => {
      setRows(response.data);
      setPagination({ page: response.pagination.page, totalPages: Math.max(1, response.pagination.totalPages) });
      setError("");
    })
    .catch((requestError) => setError(requestError.message)), [search, pagination.page]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPagination((current) => ({ ...current, page: 1 })); }, [search]);

  const create = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      await api("/sources", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          latitude: form.latitude || null,
          longitude: form.longitude || null,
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
        <div><span className="eyebrow">{t("sources.eyebrow")}</span><h1>{t("sources.title")}</h1><p>{t("sources.description")}</p></div>
        {canManage && <button className="primary-button" onClick={() => setShow(true)}><Plus />{t("sources.add")}</button>}
      </section>
      {error && <div className="analysis-error" role="alert">{error}</div>}
      {message && <div className="success-message" role="status">{message}</div>}
      <section className="panel table-panel">
        <div className="panel-heading"><div className="search-box"><Search /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t("sources.search")} /></div></div>
        {rows.length ? (
          <div className="table-scroll"><table><thead><tr><th>{t("sources.name")}</th><th>{t("sources.type")}</th><th>{t("sources.location")}</th><th>{t("sources.readings")}</th><th>{t("sources.created")}</th></tr></thead>
            <tbody>{rows.map((row) => <tr key={row.id}><td>{row.name}</td><td>{row.type || "—"}</td><td>{row.location || "—"}</td><td>{row.reading_count}</td><td>{row.created_at ? new Date(row.created_at).toLocaleDateString(language === "te" ? "te-IN" : "en-IN") : "—"}</td></tr>)}</tbody>
          </table></div>
        ) : <div className="empty-state compact"><h3>{t("sources.empty")}</h3><p>{t("sources.emptyDescription")}</p></div>}
        <div className="table-pagination"><span>{t("common.page")} {pagination.page} {t("common.of")} {pagination.totalPages}</span><div><button disabled={pagination.page <= 1} onClick={() => setPagination((current) => ({ ...current, page: current.page - 1 }))}>{t("common.previous")}</button><button disabled={pagination.page >= pagination.totalPages} onClick={() => setPagination((current) => ({ ...current, page: current.page + 1 }))}>{t("common.next")}</button></div></div>
      </section>
      {show && <div className="modal-backdrop" onMouseDown={() => setShow(false)}>
        <form className="modal-card" onSubmit={create} onMouseDown={(event) => event.stopPropagation()}>
          <h2>{t("sources.addTitle")}</h2>
          <div className="form-grid">
            <label>{t("sources.name")}<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></label>
            <label>{t("sources.type")}<input value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })} /></label>
            <label>{t("sources.location")}<input value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} /></label>
            <label>{t("sources.latitude")}<input type="number" step="any" value={form.latitude} onChange={(event) => setForm({ ...form, latitude: event.target.value })} /></label>
            <label>{t("sources.longitude")}<input type="number" step="any" value={form.longitude} onChange={(event) => setForm({ ...form, longitude: event.target.value })} /></label>
          </div>
          <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setShow(false)}>{t("common.cancel")}</button><button className="primary-button">{t("sources.create")}</button></div>
        </form>
      </div>}
    </div>
  );
}
