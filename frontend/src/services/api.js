import { localizeApiMessage } from "./apiMessage";

const configuredApiBase = (process.env.REACT_APP_API_URL || "").trim();
export const API_BASE = (configuredApiBase || (
  process.env.NODE_ENV === "production" ? "" : "http://localhost:5000/api"
)).replace(/\/+$/, "");

export function apiUrl(path) {
  if (!API_BASE) {
    throw new Error(localizeApiMessage("REACT_APP_API_URL is not configured"));
  }

  return `${API_BASE}${path}`;
}

export function getToken() {
  return localStorage.getItem("jalaraksha_token");
}

export async function api(path, options = {}) {
  const token = getToken();

  let response;
  try {
    response = await fetch(apiUrl(path), {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
    });
  } catch (error) {
    throw new Error(localizeApiMessage(error.message));
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const validationMessage = data.errors?.[0]?.msg;
    throw new Error(localizeApiMessage(data.message || validationMessage || "Request failed"));
  }

  return data;
}