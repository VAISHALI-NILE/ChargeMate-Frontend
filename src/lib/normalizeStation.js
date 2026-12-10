/**
 * Normalizes a station from any source (v1 API, legacy scraped records, demo data)
 * into the shape the UI uses. Unknown values stay null — never invent data.
 */
const pick = (...values) => {
  for (const v of values) {
    if (v !== undefined && v !== null && String(v).trim() !== "") return v;
  }
  return null;
};

const toNumber = (v) => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

const SAFE_URL = /^https:\/\//i;

/** Attribution for records that came from another dataset, e.g. Open Charge Map. */
function normalizeSource(s) {
  if (!s || typeof s !== "object" || !pick(s.provider)) return null;
  const verified = s.verifiedAt && !Number.isNaN(Date.parse(s.verifiedAt)) ? s.verifiedAt : null;
  return {
    provider: String(s.provider),
    license: pick(s.license),
    url: SAFE_URL.test(s.url || "") ? s.url : null,
    verifiedAt: verified,
    isOpenChargeMap: /openchargemap\.org/i.test(s.url || ""),
  };
}

export function normalizeStation(raw, { demo = false } = {}) {
  const d = raw || {};
  const coords = d.coordinates || {};
  const latitude = toNumber(pick(d.latitude, coords.latitude, d.Latitude, d.lat));
  const longitude = toNumber(pick(d.longitude, coords.longitude, d.Longitude, d.lng));
  const connectors = (Array.isArray(d.connectors) ? d.connectors : [])
    .map((c) => (typeof c === "string" ? { type: c } : c))
    .filter((c) => c && c.type)
    .map((c) => ({ type: String(c.type).trim(), powerKw: toNumber(c.powerKw ?? c.power), count: toNumber(c.count) }));
  const maxPowerKw = connectors.reduce((m, c) => (c.powerKw !== null && c.powerKw > (m || 0) ? c.powerKw : m), null);
  const score = d.rating && typeof d.rating === "object" ? toNumber(d.rating.score) : toNumber(pick(d.totalScore, d.Rating));
  const reviews =
    d.rating && typeof d.rating === "object" ? toNumber(d.rating.count) : toNumber(pick(d.reviewsCount, d.Reviews_count));

  return {
    id: String(pick(d._id, d.id) || ""),
    name: pick(d.name, d.Place_name) || "Unnamed station",
    address: pick(d.address, d.Address1, typeof d.location === "string" ? d.location : null),
    city: pick(d.city, d.City),
    latitude,
    longitude,
    hasLocation: latitude !== null && longitude !== null,
    network: pick(d.network, d.category),
    connectors,
    maxPowerKw,
    pricing: pick(d.pricing),
    hours: pick(d.hours, d.Opening_hours),
    amenities: Array.isArray(d.amenities) ? d.amenities.filter(Boolean) : [],
    phone: pick(d.phone, d.Phone),
    email: pick(d.email, Array.isArray(d.emails) ? d.emails[0] : null),
    website: pick(d.website, d.Website),
    image: pick(d.image, d.Featured_Image),
    mapsUrl: pick(d.mapsUrl, typeof d.Location === "string" && /^https?:/i.test(d.Location) ? d.Location : null),
    rating: score !== null && score > 0 ? { score, count: reviews } : null,
    access: pick(d.access),
    source: normalizeSource(d.source),
    demo: Boolean(demo || d.demo),
  };
}
