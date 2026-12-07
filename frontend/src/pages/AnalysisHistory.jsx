
import { useEffect, useState } from "react";
import { getAnalysisHistory } from "../services/analysisHistoryService";

function AnalysisHistory() {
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
        setError(err.message || "Unable to load history.");
      } finally {
        setLoading(false);
      }
    }

    loadHistory();
  }, [pagination.page, pagination.limit, status]);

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

    return date.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  function getStatusLabel(value) {
    if (!value) return "Unknown";

    if (value === "WITHIN_CONFIGURED_RANGE") {
      return "Within range";
    }

    return value.charAt(0) + value.slice(1).toLowerCase();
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
          <h1>Analysis History</h1>
          <p>View previously analyzed water quality records.</p>
        </div>

        <select
          className="history-filter"
          value={status}
          onChange={handleStatusChange}
          aria-label="Filter by status"
        >
          <option value="">All Statuses</option>
          <option value="WITHIN_CONFIGURED_RANGE">Within range</option>
          <option value="WARNING">Warning</option>
          <option value="CRITICAL">Critical</option>
          <option value="UNKNOWN">Unknown</option>
        </select>
      </div>

      <div className="panel history-panel">
        <div className="panel-heading">
          <div>
            <h3>Water Analysis Records</h3>
            <p>{pagination.totalRecords} records found</p>
          </div>
        </div>

        {loading ? (
          <div className="history-message">
            Loading analysis history...
          </div>
        ) : error ? (
          <div className="history-error">{error}</div>
        ) : records.length === 0 ? (
          <div className="history-message">
            No analysis records found.
          </div>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>ANALYSIS ID</th>
                  <th>READING ID</th>
                  <th>SOURCE ID</th>
                  <th>STATUS</th>
                  <th>ANALYZED AT</th>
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
            Page {pagination.page} of {pagination.totalPages}
          </span>

          <div className="history-pagination-buttons">
            <button
              onClick={handlePrevious}
              disabled={loading || pagination.page <= 1}
            >
              ← Previous
            </button>

            <button
              onClick={handleNext}
              disabled={loading || pagination.page >= pagination.totalPages}
            >
              Next →
            </button>
          </div>
        </div>
      </div>

      {/* Analysis Details Modal */}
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
                <h2>Analysis Details</h2>
                <p>
                  Analysis ID:{" "}
                  {selectedRecord.id ?? selectedRecord.analysis_id ?? "—"}
                </p>
              </div>

              <button
                type="button"
                className="details-close"
                onClick={() => setSelectedRecord(null)}
              >
                ✕
              </button>
            </div>

            <div className="details-info-grid">
              <div>
                <span>Reading ID</span>
                <strong>{selectedRecord.reading_id ?? "—"}</strong>
              </div>

              <div>
                <span>Source ID</span>
                <strong>{selectedRecord.source_id ?? "—"}</strong>
              </div>

              <div>
                <span>Overall Status</span>
                <strong>
                  {getStatusLabel(selectedRecord.overall_status)}
                </strong>
              </div>

              <div>
                <span>Analyzed At</span>
                <strong>{formatDate(selectedRecord.analyzed_at)}</strong>
              </div>
            </div>

            <h3>Parameter Results</h3>

            {Array.isArray(selectedRecord.parameter_results) &&
            selectedRecord.parameter_results.length > 0 ? (
              <div className="analysis-parameter-list">
                {selectedRecord.parameter_results.map((parameter, index) => (
                  <div
                    className="analysis-parameter"
                    key={`${parameter.parameter_code || "parameter"}-${index}`}
                  >
                    <div>
                      <strong>{parameter.parameter_name || parameter.parameter_code || "Parameter"}</strong>
                      <p>
                        {parameter.measured_value ?? "—"}{" "}
                        {parameter.unit || ""}
                      </p>
                    </div>

                    <span>{parameter.status || "Unknown"}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="details-empty">
                Parameter details are not available in this history response.
              </p>
            )}

            <h3>Analysis Notes</h3>

            <p className="details-notes">
              {selectedRecord.analysis_notes ||
                "No additional notes available."}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default AnalysisHistory;
