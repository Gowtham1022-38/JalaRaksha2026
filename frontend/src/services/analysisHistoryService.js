
import { api } from "./api";

export async function getAnalysisHistory(page = 1, limit = 10, status = "") {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (status) {
    params.append("status", status);
  }

  return api(`/analysis/history?${params.toString()}`);
}
