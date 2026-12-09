import { API_URL } from "../config";

export class ApiError extends Error {
  constructor(message, { status = 0, fields = null } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fields = fields;
  }
}

/**
 * fetch() wrapper with a timeout, JSON parsing and consistent errors.
 * status 0 means the request never reached the server (offline, timeout, CORS).
 */
export async function requestJson(path, { method = "GET", body, timeoutMs = 25000, signal } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new DOMException("Timeout", "TimeoutError")), timeoutMs);
  const onAbort = () => controller.abort(signal.reason);
  if (signal) signal.addEventListener("abort", onAbort);

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json", Accept: "application/json" } : { Accept: "application/json" },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (err) {
    if (signal && signal.aborted) throw err;
    const timedOut = err && (err.name === "TimeoutError" || err.name === "AbortError");
    throw new ApiError(
      timedOut
        ? "The station service took too long to respond."
        : "We couldn't reach the station service. Check your connection.",
      { status: 0 },
    );
  } finally {
    clearTimeout(timer);
    if (signal) signal.removeEventListener("abort", onAbort);
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }
  if (!response.ok) {
    throw new ApiError((payload && payload.error) || `Request failed (${response.status}).`, {
      status: response.status,
      fields: payload && payload.fields,
    });
  }
  return payload;
}
