import { requestJson, ApiError } from "./client";
import { normalizeStation } from "../lib/normalizeStation";

/**
 * Loads every station. Uses the v1 API and falls back to the legacy route so the
 * app keeps working against backends that haven't been redeployed yet.
 * @returns {Promise<{ stations: object[], source: "live" | "demo" }>}
 */
export async function fetchStations({ signal } = {}) {
  try {
    const payload = await requestJson("/api/stations", { signal });
    const demo = payload && payload.meta && payload.meta.mode === "demo";
    return { stations: (payload.data || []).map((s) => normalizeStation(s, { demo })), source: demo ? "demo" : "live" };
  } catch (err) {
    if (!(err instanceof ApiError) || err.status !== 404) throw err;
    const legacy = await requestJson("/Backend/test/stations", { signal });
    return { stations: (Array.isArray(legacy) ? legacy : []).map((s) => normalizeStation(s)), source: "live" };
  }
}

/** Sends a station-host submission. Resolves with { id, status }. Throws ApiError (with .fields on 422). */
export async function submitStation(payload) {
  const res = await requestJson("/api/station-submissions", { method: "POST", body: payload, timeoutMs: 30000 });
  return res.data;
}
