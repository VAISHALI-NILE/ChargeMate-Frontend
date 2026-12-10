import { CONNECTOR_TYPES, SPEEDS, is24h } from "./charging";
import { distanceKm } from "./geo";

export const EMPTY_FILTERS = { q: "", connectors: [], speed: "", network: "", open24: false, sort: "relevance" };

export const searchText = (s) => [s.name, s.address, s.city, s.network].filter(Boolean).join(" ").toLowerCase();

/** Every search word must appear somewhere in the station's name, address, city or network. */
export function matchesQuery(station, q) {
  const words = (q || "")
    .toLowerCase()
    .split(/[\s,]+/)
    .filter(Boolean);
  if (!words.length) return true;
  const hay = searchText(station);
  return words.every((w) => hay.includes(w));
}

export function applyFilters(stations, filters, origin = null) {
  const { q, connectors = [], speed, network, open24, sort } = { ...EMPTY_FILTERS, ...filters };
  const speedDef = SPEEDS.find((s) => s.id === speed);
  const result = stations
    .filter((s) => matchesQuery(s, q))
    .filter((s) => !connectors.length || s.connectors.some((c) => connectors.includes(c.type)))
    .filter((s) => !speedDef || speedDef.test(s.maxPowerKw))
    .filter((s) => !network || s.network === network)
    .filter((s) => !open24 || is24h(s.hours))
    .map((s) => ({ station: s, distance: origin && s.hasLocation ? distanceKm(origin, s) : null }));

  const byName = (a, b) => a.station.name.localeCompare(b.station.name);
  const sorters = {
    distance: (a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity) || byName(a, b),
    power: (a, b) => (b.station.maxPowerKw ?? -1) - (a.station.maxPowerKw ?? -1) || byName(a, b),
    name: byName,
  };
  const effectiveSort = sort === "relevance" ? (origin ? "distance" : null) : sort;
  if (sorters[effectiveSort]) result.sort(sorters[effectiveSort]);
  return result;
}

export const activeFilterCount = (f) =>
  (f.connectors?.length || 0) + (f.speed ? 1 : 0) + (f.network ? 1 : 0) + (f.open24 ? 1 : 0);

/**
 * Distinct values for filter controls, so we only offer options the data supports.
 * Connectors: the standard types in guide order, then any others by how many stations have them.
 */
export function filterOptions(stations) {
  const connectors = new Map();
  const networks = new Set();
  stations.forEach((s) => {
    new Set(s.connectors.map((c) => c.type)).forEach((t) => connectors.set(t, (connectors.get(t) || 0) + 1));
    if (s.network) networks.add(s.network);
  });
  const rank = (t) => (CONNECTOR_TYPES.includes(t) ? CONNECTOR_TYPES.indexOf(t) : CONNECTOR_TYPES.length);
  return {
    connectors: [...connectors.keys()].sort(
      (a, b) => rank(a) - rank(b) || connectors.get(b) - connectors.get(a) || a.localeCompare(b),
    ),
    networks: [...networks].sort(),
    hasPower: stations.some((s) => s.maxPowerKw !== null),
    hasHours: stations.some((s) => is24h(s.hours)),
  };
}

/** Search suggestions: matching cities first, then station names. */
export function getSuggestions(stations, q, limit = 6) {
  const term = (q || "").trim().toLowerCase();
  if (term.length < 2) return [];
  const seen = new Set();
  const out = [];
  const add = (value, kind) => {
    const key = value.toLowerCase();
    if (!seen.has(key) && key.includes(term)) {
      seen.add(key);
      out.push({ value, kind });
    }
  };
  stations.forEach((s) => s.city && add(s.city, "City"));
  stations.forEach((s) => add(s.name, "Station"));
  return out.slice(0, limit);
}

/** Serialises filters to/from URL search params. */
export function filtersFromParams(params) {
  return {
    q: params.get("q") || "",
    connectors: (params.get("connector") || "").split(",").filter(Boolean),
    speed: params.get("speed") || "",
    network: params.get("network") || "",
    open24: params.get("open24") === "1",
    sort: params.get("sort") || "relevance",
  };
}

export function paramsFromFilters(f) {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  if (f.connectors.length) p.set("connector", f.connectors.join(","));
  if (f.speed) p.set("speed", f.speed);
  if (f.network) p.set("network", f.network);
  if (f.open24) p.set("open24", "1");
  if (f.sort && f.sort !== "relevance") p.set("sort", f.sort);
  return p;
}
