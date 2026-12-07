
import { useState } from "react";
import { Download, FileText } from "lucide-react";
import { API_BASE, getToken } from "../services/api";
import { useLanguage } from "../contexts/LanguageContext";
import { localizeApiMessage } from "../services/apiMessage";

export default function Reports() {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const download = async () => {
    setLoading(true);
    setError("");

    try {
      const token = getToken();

      const response = await fetch(`${API_BASE}/reports/export`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(t("reports.error"));
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "jalaraksha-readings.csv";

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(localizeApiMessage(err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <section className="page-heading">
        <div>
          <span className="eyebrow">{t("reports.eyebrow")}</span>
          <h1>{t("reports.title")}</h1>
          <p>{t("reports.description")}</p>
        </div>
      </section>

      <section className="report-grid">
        <article className="panel report-card">
          <div className="report-icon">
            <FileText />
          </div>

          <div>
            <h3>{t("reports.readingsTitle")}</h3>
            <p>{t("reports.readingsDescription")}</p>
          </div>

          {error && <div className="analysis-error">{error}</div>}

          <button
            className="primary-button"
            onClick={download}
            disabled={loading}
          >
            <Download />
            {loading ? t("reports.downloading") : t("reports.download")}
          </button>
        </article>
      </section>
    </div>
  );
}
