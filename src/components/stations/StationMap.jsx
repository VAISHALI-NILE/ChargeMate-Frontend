import React, { useEffect, useMemo, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap, CircleMarker } from "react-leaflet";
import L from "leaflet";
import { Link } from "react-router-dom";
import "leaflet/dist/leaflet.css";
import { MAP_ATTRIBUTION, MAP_TILE_URL, DEFAULT_CENTER } from "../../config";
import { formatKw, speedLevel } from "../../lib/charging";

const iconCache = new Map();
function pinIcon(kw, active) {
  const key = `${kw}-${active}`;
  if (!iconCache.has(key)) {
    iconCache.set(
      key,
      L.divIcon({
        className: "",
        html: `<span class="cm-pin cm-pin--l${speedLevel(kw)} ${active ? "is-active" : ""}"><span>${kw !== null ? Math.round(kw) : "–"}</span></span>`,
        iconSize: [38, 44],
        iconAnchor: [19, 42],
        popupAnchor: [0, -38],
      }),
    );
  }
  return iconCache.get(key);
}

/** Keeps the viewport in sync with the stations, selection and container size. */
function ViewportSync({ points, selected, userLocation, resizeKey }) {
  const map = useMap();
  const signature = points.map((p) => p.join(",")).join("|");

  // Re-fit when the results change or the container becomes visible/resized
  // (Leaflet can't measure a hidden container, e.g. the mobile list view).
  useEffect(() => {
    const t = setTimeout(() => {
      map.invalidateSize();
      if (selected && selected.hasLocation) {
        map.setView([selected.latitude, selected.longitude], Math.max(map.getZoom(), 14));
        return;
      }
      if (!points.length) return;
      const bounds = L.latLngBounds(points);
      if (userLocation) bounds.extend([userLocation.latitude, userLocation.longitude]);
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
    }, 60);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature, userLocation, resizeKey, map]);

  useEffect(() => {
    if (selected && selected.hasLocation) {
      map.flyTo([selected.latitude, selected.longitude], Math.max(map.getZoom(), 14), { duration: 0.5 });
    }
  }, [selected, map]);

  return null;
}

/**
 * Interactive Leaflet map of stations. Markers show the station's max power (kW).
 * Clicking a marker selects the station and opens a popup with a details link.
 */
export default function StationMap({
  stations,
  selectedId,
  hoveredId,
  onSelect,
  userLocation,
  resizeKey,
  interactive = true,
  fromSearch,
  popups = true,
  label = "Map of charging stations",
}) {
  const markerRefs = useRef({});
  const located = useMemo(() => stations.filter((s) => s.hasLocation), [stations]);
  const points = useMemo(() => located.map((s) => [s.latitude, s.longitude]), [located]);
  const selected = located.find((s) => s.id === selectedId) || null;

  useEffect(() => {
    const marker = selectedId && markerRefs.current[selectedId];
    if (marker && popups) marker.openPopup();
  }, [selectedId, popups]);

  // Start at the stations' bounds so Leaflet doesn't fetch tiles for a view it immediately replaces.
  const initialView =
    points.length > 1
      ? { bounds: L.latLngBounds(points), boundsOptions: { padding: [40, 40], maxZoom: 14 } }
      : { center: points[0] || DEFAULT_CENTER, zoom: points.length ? 14 : 11 };

  return (
    <div className="cm-map" role="region" aria-label={label}>
      <MapContainer
        {...initialView}
        scrollWheelZoom={interactive}
        dragging={interactive}
        zoomControl={interactive}
        doubleClickZoom={interactive}
        touchZoom={interactive}
        keyboard={interactive}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer url={MAP_TILE_URL} attribution={MAP_ATTRIBUTION} />
        <ViewportSync points={points} selected={selected} userLocation={userLocation} resizeKey={resizeKey} />
        {userLocation && (
          <CircleMarker
            center={[userLocation.latitude, userLocation.longitude]}
            radius={8}
            pathOptions={{ color: "#ffffff", weight: 3, fillColor: "#2563eb", fillOpacity: 1 }}
          >
            <Popup>You are here</Popup>
          </CircleMarker>
        )}
        {located.map((s) => (
          <Marker
            key={s.id}
            position={[s.latitude, s.longitude]}
            icon={pinIcon(s.maxPowerKw, s.id === selectedId || s.id === hoveredId)}
            title={s.name}
            alt={s.name}
            keyboard={interactive}
            zIndexOffset={s.id === selectedId || s.id === hoveredId ? 1000 : 0}
            ref={(ref) => {
              if (ref) markerRefs.current[s.id] = ref;
            }}
            eventHandlers={onSelect ? { click: () => onSelect(s.id) } : undefined}
          >
            {interactive && popups && (
              <Popup>
                <div className="cm-popup">
                  <strong>{s.name}</strong>
                  <span>
                    {s.maxPowerKw !== null ? `Up to ${formatKw(s.maxPowerKw)}` : "Power not listed"}
                    {s.connectors.length > 0 && ` · ${[...new Set(s.connectors.map((c) => c.type))].join(", ")}`}
                  </span>
                  <Link to={`/stations/${encodeURIComponent(s.id)}`} state={fromSearch ? { from: fromSearch } : undefined}>
                    View details →
                  </Link>
                </div>
              </Popup>
            )}
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
