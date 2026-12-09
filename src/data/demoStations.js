import dataset from "./demo-stations.json";
import { normalizeStation } from "../lib/normalizeStation";

/**
 * FICTIONAL sample stations for demo mode. Kept separate from live data and always
 * flagged `demo: true` so the UI can label them. Mirrors ChargeMate-backend/data/demo-stations.json.
 */
export const demoStations = dataset.stations.map((s) => normalizeStation(s, { demo: true }));
