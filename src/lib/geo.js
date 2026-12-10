const toRad = (deg) => (deg * Math.PI) / 180;

/** Great-circle distance in kilometres. */
export function distanceKm(a, b) {
  if (!a || !b || a.latitude == null || b.latitude == null) return null;
  const R = 6371;
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function formatDistance(km) {
  if (km === null || km === undefined) return null;
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km < 10 ? km.toFixed(1) : Math.round(km)} km`;
}

/** Google Maps directions link (no API key required). */
export function directionsUrl(station) {
  if (station.hasLocation) {
    return `https://www.google.com/maps/dir/?api=1&destination=${station.latitude},${station.longitude}`;
  }
  if (station.mapsUrl) return station.mapsUrl;
  const query = [station.name, station.address, station.city].filter(Boolean).join(", ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/** Address plus city, without repeating the city when the address already ends with it. */
export function fullAddress(station) {
  const { address, city } = station;
  if (!address) return city || null;
  if (!city) return address;
  const escaped = city.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[\\s,])${escaped}([\\s,]|$)`, "i").test(address) ? address : `${address}, ${city}`;
}
