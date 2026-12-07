
import { useState } from "react";
import { analyzeWater } from "../services/analysisService";

function WaterAnalysis() {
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
      setError("Reading ID and Source ID must be positive integers.");
      return;
    }

    if (
      form.ph === "" ||
      form.tds === "" ||
      form.turbidity === "" ||
      !form.readingTimestamp
    ) {
      setError("Please fill in all fields.");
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
      setError("Please enter valid non-negative water values.");
      return;
    }

    const timestamp = new Date(form.readingTimestamp);

    if (Number.isNaN(timestamp.getTime())) {
      setError("Please enter a valid reading date and time.");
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
      setError(err.message || "Unable to analyze water.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="analysis-page">
      <div className="analysis-heading">
        <div>
          <h1>Water Quality Analysis</h1>
          <p>
            Enter water reading details to analyze water quality.
          </p>
        </div>
      </div>

      <form className="analysis-form" onSubmit={handleSubmit}>
        <h2>Reading Information</h2>

        <div className="analysis-form-grid">
          <div className="analysis-field">
            <label>Reading ID</label>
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
            <label>Source ID</label>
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
            <label>Reading Date & Time</label>
            <input
              type="datetime-local"
              name="readingTimestamp"
              value={form.readingTimestamp}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <h2>Water Parameters</h2>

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
              placeholder="Example: 7.2"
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
              placeholder="Example: 450"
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
              placeholder="Example: 3.5"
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
          {loading ? "Analyzing..." : "Analyze Water"}
        </button>
      </form>

      {result && (
        <div className="analysis-result">
          <h2>Analysis Result</h2>

          <div className="analysis-result-status">
            <span>Overall Status</span>
            <strong>{result.overall_status}</strong>
          </div>

          {result.analysis_notes && (
            <p>{result.analysis_notes}</p>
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

                  <span>{parameter.status}</span>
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
