
import { api } from "./api";

export async function analyzeWater(readingData) {
  return api("/analysis/analyze", {
    method: "POST",
    body: JSON.stringify(readingData),
  });
}
