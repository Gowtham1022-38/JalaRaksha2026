
import { useState } from "react";
import { analyzeWater } from "../services/analysisService";
import { useLanguage } from "../contexts/LanguageContext";
import { localizeApiMessage } from "../services/apiMessage";

function WaterAnalysis() {
  const { t } = useLanguage();
  const [form, setForm] = useState({
    reading_id: "",
    source_id: "",
    readingTimestamp: new Date().toISOString().slice(0, 16),
    ph: "",
    tds: "",
    turbidity: "",
  });

  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setResult(null);

    const readingId = Number(form.reading_id);
    const sourceId = Number(form.source_id);

    if (
      !Number.isSafeInteger(readingId) ||
      readingId <= 0 ||
      !Number.isSafeInteger(sourceId) ||
      sourceId <= 0
    ) {
      setError(t("analysis.validationIds"));
      return;
    }

    if (
      form.ph === "" ||
      form.tds === "" ||
      form.turbidity === "" ||
      !form.readingTimestamp
    ) {
      setError(t("analysis.validationRequired"));
      return;
    }

    const ph = Number(form.ph);
    const tds = Number(form.tds);
    const turbidity = Number(form.turbidity);

    if (
      !Number.isFinite(ph) ||
      !Number.isFinite(tds) ||
      !Number.isFinite(turbidity) ||
      ph < 0 ||
      tds < 0 ||
      turbidity < 0
    ) {
      setError(t("analysis.validationValues"));
      return;
    }

    const timestamp = new Date(form.readingTimestamp);

    if (Number.isNaN(timestamp.getTime())) {
      setError(t("analysis.validationDate"));
      return;
    }

    const payload = {
      reading_id: readingId,
      source_id: sourceId,
      readingTimestamp: timestamp.toISOString(),
      readings: {
        ph,
        tds,
        turbidity,
      },
    };

    try {
      setLoading(true);

      const data = await analyzeWater(payload);
      setResult(data.data);
    } catch (err) {
      setError(err.message || t("analysis.error"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="analysis-page">
      <div className="analysis-heading">
        <div>
          <h1>{t("analysis.title")}</h1>
          <p>{t("analysis.description")}</p>
        </div>
      </div>

      <form className="analysis-form" onSubmit={handleSubmit}>
        <h2>{t("analysis.readingInfo")}</h2>

        <div className="analysis-form-grid">
          <div className="analysis-field">
            <label>{t("analysis.readingId")}</label>
            <input
              type="number"
              name="reading_id"
              value={form.reading_id}
              onChange={handleChange}
              min="1"
              required
            />
          </div>

          <div className="analysis-field">
            <label>{t("analysis.sourceId")}</label>
            <input
              type="number"
              name="source_id"
              value={form.source_id}
              onChange={handleChange}
              min="1"
              required
            />
          </div>

          <div className="analysis-field analysis-full-width">
            <label>{t("analysis.timestamp")}</label>
            <input
              type="datetime-local"
              name="readingTimestamp"
              value={form.readingTimestamp}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <h2>{t("analysis.parameters")}</h2>

        <div className="analysis-form-grid">
          <div className="analysis-field">
            <label>pH</label>
            <input
              type="number"
              name="ph"
              value={form.ph}
              onChange={handleChange}
              min="0"
              max="14"
              step="0.1"
              placeholder="7.2"
              required
            />
          </div>

          <div className="analysis-field">
            <label>TDS (mg/L)</label>
            <input
              type="number"
              name="tds"
              value={form.tds}
              onChange={handleChange}
              min="0"
              step="any"
              placeholder="450"
              required
            />
          </div>

          <div className="analysis-field">
            <label>Turbidity (NTU)</label>
            <input
              type="number"
              name="turbidity"
              value={form.turbidity}
              onChange={handleChange}
              min="0"
              step="any"
              placeholder="3.5"
              required
            />
          </div>
        </div>

        {error && (
          <div className="analysis-error">
            {error}
          </div>
        )}

        <button
          type="submit"
          className="analysis-submit"
          disabled={loading}
        >
          {loading ? t("analysis.analyzing") : t("analysis.analyze")}
        </button>
      </form>

      {result && (
        <div className="analysis-result">
          <div className="success-message" role="status">{t("analysis.success")}</div>
          <h2>{t("analysis.result")}</h2>

          <div className="analysis-result-status">
            <span>{t("analysis.overallStatus")}</span>
            <strong className={`status-badge ${String(result.overall_status).toLowerCase()}`}>{t(`status.${result.overall_status}`)}</strong>
          </div>

          {result.analysis_notes && (
            <p>{localizeApiMessage(result.analysis_notes)}</p>
          )}

          {result.parameter_results?.length > 0 && (
            <div className="analysis-parameter-list">
              {result.parameter_results.map((parameter, index) => (
                <div
                  className="analysis-parameter"
                  key={`${parameter.parameter_code}-${index}`}
                >
                  <div>
                    <strong>{parameter.parameter_name}</strong>
                    <p>
                      {parameter.measured_value} {parameter.unit}
                    </p>
                  </div>

                  <span className={`status-badge ${String(parameter.status).toLowerCase()}`}>{t(`status.${parameter.status}`)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default WaterAnalysis;
