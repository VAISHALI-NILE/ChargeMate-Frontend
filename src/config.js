/** Runtime configuration. All values come from REACT_APP_* env vars (see .env.example). */
export const API_URL = (process.env.REACT_APP_API_URL || "https://chargemate-backend-1.onrender.com").replace(/\/+$/, "");

/** When "demo", the app never calls the API for stations and always shows the fictional sample data. */
export const FORCE_DEMO = (process.env.REACT_APP_DATA_MODE || "").toLowerCase() === "demo";

/** Map tiles. Defaults to OpenStreetMap (free, no key; fair-use policy applies). */
export const MAP_TILE_URL = process.env.REACT_APP_MAP_TILE_URL || "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
export const MAP_ATTRIBUTION =
  process.env.REACT_APP_MAP_ATTRIBUTION ||
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

/** Map centre used before any stations load (Chhatrapati Sambhajinagar, the original map's area). */
export const DEFAULT_CENTER = [19.8762, 75.3433];

export const SOURCE_CODE_URL = "https://github.com/VAISHALI-NILE/ChargeMate-Frontend";
