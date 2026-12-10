import { applyFilters, filterOptions, filtersFromParams, getSuggestions, paramsFromFilters } from "./filters";
import { normalizeStation } from "./normalizeStation";
import { STATIONS } from "../test/utils";

const stations = STATIONS.map((s) => normalizeStation(s));
const ids = (results) => results.map((r) => r.station.id);

test("search matches every word across name, address and city", () => {
  expect(ids(applyFilters(stations, { q: "mall pune" }))).toEqual(["s2"]);
  expect(ids(applyFilters(stations, { q: "sambhajinagar" }))).toEqual(["s3"]);
  expect(applyFilters(stations, { q: "nowhere" })).toHaveLength(0);
});

test("connector, speed, network and 24h filters", () => {
  expect(ids(applyFilters(stations, { connectors: ["Type 2"] }))).toEqual(["s2"]);
  expect(ids(applyFilters(stations, { speed: "ultra" }))).toEqual(["s1"]);
  expect(ids(applyFilters(stations, { speed: "standard" }))).toEqual(["s2"]);
  expect(ids(applyFilters(stations, { network: "NetA" }))).toEqual(["s1"]);
  expect(ids(applyFilters(stations, { open24: true }))).toEqual(["s1"]);
});

test("stations without connector data never match a connector filter", () => {
  expect(ids(applyFilters(stations, { connectors: ["CCS2", "Type 2"] }))).not.toContain("s3");
});

test("sorts by distance when an origin is given, and by power on request", () => {
  const near = applyFilters(stations, {}, { latitude: 19.86, longitude: 75.32 });
  expect(near[0].station.id).toBe("s3");
  expect(near[0].distance).toBeCloseTo(0, 1);
  expect(ids(applyFilters(stations, { sort: "power" }))).toEqual(["s1", "s2", "s3"]);
});

test("filter options only include values present in the data", () => {
  const opts = filterOptions(stations);
  expect(opts.connectors).toEqual(["CCS2", "Type 2"]);
  expect(opts.networks).toEqual(["NetA", "NetB"]);
  expect(opts.hasHours).toBe(true);
});

test("suggestions list cities before station names", () => {
  expect(getSuggestions(stations, "pu")[0]).toEqual({ value: "Pune", kind: "City" });
  expect(getSuggestions(stations, "a")).toEqual([]);
});

test("filters round-trip through URL params", () => {
  const f = { q: "pune", connectors: ["CCS2", "Type 2"], speed: "fast", network: "NetA", open24: true, sort: "power" };
  expect(filtersFromParams(paramsFromFilters(f))).toEqual(f);
});

test("standard connectors come first, then others by how common they are", () => {
  const mk = (id, types) => normalizeStation({ id, name: id, latitude: 1, longitude: 1, connectors: types.map((type) => ({ type })) });
  const opts = filterOptions([mk("a", ["Type M", "CEE 3 Pin"]), mk("b", ["CEE 3 Pin", "Type 2"]), mk("c", ["CCS2"])]);
  expect(opts.connectors).toEqual(["CCS2", "Type 2", "CEE 3 Pin", "Type M"]);
});
