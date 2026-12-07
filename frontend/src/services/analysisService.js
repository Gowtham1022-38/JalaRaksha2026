
const API_URL = "http://localhost:5000/api/analysis/analyze";

export async function analyzeWater(readingData) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(readingData),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "Water analysis failed"
    );
  }

  return result;
}
