
const API_URL = "http://localhost:5000/api/analysis/history";

export async function getAnalysisHistory(page = 1, limit = 10, status = "") {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (status) {
    params.append("status", status);
  }

  const response = await fetch(`${API_URL}?${params.toString()}`);

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "Failed to load analysis history"
    );
  }

  return result;
}
