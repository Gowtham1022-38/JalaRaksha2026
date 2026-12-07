
import { useEffect, useState } from "react";
import { getAnalysisHistory } from "../services/analysisHistoryService";
import { useLanguage } from "../contexts/LanguageContext";
import { localizeApiMessage } from "../services/apiMessage";

function AnalysisHistory() {
  const { language, t } = useLanguage();
  const [records, setRecords] = useState([]);

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    totalRecords: 0,
    totalPages: 1,
  });

  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Selected record for Analysis Details modal
  const [selectedRecord, setSelectedRecord] = useState(null);

  useEffect(() => {
    async function loadHistory() {
      try {
        setLoading(true);
        setError("");

        const response = await getAnalysisHistory(
          pagination.page,
          pagination.limit,
          status
        );

        const data = response.data;
        let rows = [];

        if (Array.isArray(data)) {
          rows = data;
        } else if (Array.isArray(data?.records)) {
          rows = data.records;
        } else if (Array.isArray(data?.results)) {
          rows = data.results;
        } else if (Array.isArray(response.records)) {
          rows = response.records;
        } else if (Array.isArray(response.results)) {
          rows = response.results;
        }

        setRecords(rows);

        const pageInfo = data?.pagination || response.pagination || {};

        const totalRecords =
          Number(pageInfo.totalRecords) ||
          Number(pageInfo.total_records) ||
          rows.length;

        const totalPages =
          Number(pageInfo.totalPages) ||
          Number(pageInfo.total_pages) ||
          Math.max(1, Math.ceil(totalRecords / pagination.limit));

        setPagination((previous) => ({
          ...previous,
          page: Number(pageInfo.page) || previous.page,
          totalRecords,
          totalPages,
        }));
      } catch (err) {
        setError(err.message || t("state.unavailable"));
      } finally {
        setLoading(false);
      }
    }

    loadHistory();
  }, [pagination.page, pagination.limit, status, t]);

  function handleStatusChange(event) {
    setStatus(event.target.value);

    setPagination((previous) => ({
      ...previous,
      page: 1,
    }));
  }

  function handlePrevious() {
    setPagination((previous) => ({
      ...previous,
      page: Math.max(1, previous.page - 1),
    }));
  }

  function handleNext() {
    setPagination((previous) => ({
      ...previous,
      page: Math.min(previous.totalPages, previous.page + 1),
    }));
  }

  function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return date.toLocaleString(language === "te" ? "te-IN" : "en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  function getStatusLabel(value) {
    return value ? t(`status.${value}`) : t("common.unknown");
  }

  function getStatusClass(value) {
    if (value === "WITHIN_CONFIGURED_RANGE") {
      return "within-range";
    }

    if (value === "WARNING") {
      return "warning";
    }

    if (value === "CRITICAL") {
      return "critical";
    }

    return "unknown";
  }

  return (
    <div className="analysis-page">
      <div className="analysis-heading history-heading">
        <div>
          <h1>{t("history.title")}</h1>
          <p>{t("history.description")}</p>
        </div>

        <select
          className="history-filter"
          value={status}
          onChange={handleStatusChange}
          aria-label={t("history.filter")}
        >
          <option value="">{t("history.allStatuses")}</option>
          <option value="WITHIN_CONFIGURED_RANGE">{t("history.withinRange")}</option>
          <option value="WARNING">{t("history.warning")}</option>
          <option value="CRITICAL">{t("history.critical")}</option>
          <option value="UNKNOWN">{t("history.unknown")}</option>
        </select>
      </div>

      <div className="panel history-panel">
        <div className="panel-heading">
          <div>
            <h3>{t("history.records")}</h3>
            <p>{pagination.totalRecords} {t("history.recordsFound")}</p>
          </div>
        </div>

        {loading ? (
          <div className="history-message">
            {t("history.loading")}
          </div>
        ) : error ? (
          <div className="history-error">{error}</div>
        ) : records.length === 0 ? (
          <div className="history-message">
            {t("history.empty")}
          </div>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>{t("history.analysisId")}</th>
                  <th>{t("history.readingId")}</th>
                  <th>{t("history.sourceId")}</th>
                  <th>{t("history.status")}</th>
                  <th>{t("history.analyzedAt")}</th>
                </tr>
              </thead>

              <tbody>
                {records.map((record, index) => (
                  <tr
                    key={
                      record.id ||
                      record.analysis_id ||
                      `${record.reading_id}-${index}`
                    }
                  >
                    <td>
                      <button
                        type="button"
                        className="record-id detail-link"
                        onClick={() => setSelectedRecord(record)}
                      >
                        {record.id ?? record.analysis_id ?? "—"}
                      </button>
                    </td>

                    <td>{record.reading_id ?? "—"}</td>
                    <td>{record.source_id ?? "—"}</td>

                    <td>
                      <span
                        className={`status-badge ${getStatusClass(
                          record.overall_status
                        )}`}
                      >
                        {getStatusLabel(record.overall_status)}
                      </span>
                    </td>

                    <td>{formatDate(record.analyzed_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="history-pagination">
          <span>
            {t("history.page")} {pagination.page} {t("history.of")} {pagination.totalPages}
          </span>

          <div className="history-pagination-buttons">
            <button
              onClick={handlePrevious}
              disabled={loading || pagination.page <= 1}
            >
              ← {t("history.previous")}
            </button>

            <button
              onClick={handleNext}
              disabled={loading || pagination.page >= pagination.totalPages}
            >
              {t("history.next")} →
            </button>
          </div>
        </div>
      </div>

      {selectedRecord && (
        <div
          className="details-overlay"
          onClick={() => setSelectedRecord(null)}
        >
          <div
            className="details-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="details-header">
              <div>
                <h2>{t("history.details")}</h2>
                <p>
                  Analysis ID:{" "}
                  {selectedRecord.id ?? selectedRecord.analysis_id ?? "—"}
                </p>
              </div>

              <button
                type="button"
                className="details-close"
                aria-label={t("common.close")}
                onClick={() => setSelectedRecord(null)}
              >
                ×
              </button>
            </div>

            <div className="details-info-grid">
              <div>
                <span>{t("analysis.readingId")}</span>
                <strong>{selectedRecord.reading_id ?? "—"}</strong>
              </div>

              <div>
                <span>{t("analysis.sourceId")}</span>
                <strong>{selectedRecord.source_id ?? "—"}</strong>
              </div>

              <div>
                <span>{t("analysis.overallStatus")}</span>
                <strong>
                  {getStatusLabel(selectedRecord.overall_status)}
                </strong>
              </div>

              <div>
                <span>{t("history.analyzedAt")}</span>
                <strong>{formatDate(selectedRecord.analyzed_at)}</strong>
              </div>
            </div>

            <h3>{t("history.parameterResults")}</h3>

            {Array.isArray(selectedRecord.parameter_results) &&
            selectedRecord.parameter_results.length > 0 ? (
              <div className="analysis-parameter-list">
                {selectedRecord.parameter_results.map((parameter, index) => (
                  <div
                    className="analysis-parameter"
                    key={`${parameter.parameter_code || "parameter"}-${index}`}
                  >
                    <div>
                      <strong>{parameter.parameter_name || parameter.parameter_code || t("analysis.parameter")}</strong>
                      <p>
                        {parameter.measured_value ?? "—"}{" "}
                        {parameter.unit || ""}
                      </p>
                    </div>

                    <span className={`status-badge ${String(parameter.status || "UNKNOWN").toLowerCase()}`}>{t(`status.${parameter.status || "UNKNOWN"}`)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="details-empty">
                {t("history.noParameters")}
              </p>
            )}

            <h3>{t("history.notes")}</h3>

            <p className="details-notes">
              {localizeApiMessage(selectedRecord.analysis_notes || t("history.noNotes"), language)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default AnalysisHistory;
