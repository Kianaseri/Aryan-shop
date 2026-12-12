import { API_URL } from "../config/constants";

export async function apiRequest(path, { method = "GET", body, signal } = {}) {
  const isFormData = body instanceof FormData;

  const response = await fetch(`${API_URL}/${path}`, {
    method,
    credentials: "include",
    headers:
      body && !isFormData ? { "Content-Type": "application/json" } : undefined,
    body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
    signal,
  });

  const data = await response.json().catch(() => null);

  return { ok: response.ok, status: response.status, data };
}
