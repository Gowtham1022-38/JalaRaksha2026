import { localizeApiMessage } from "./apiMessage";

export const API_BASE =
  process.env.REACT_APP_API_URL || "http://localhost:5000/api";

export function getToken() {
  return localStorage.getItem("jalaraksha_token");
}

export async function api(path, options = {}) {
  const token = getToken();

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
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