import React from "react";
import { Link } from "react-router-dom";
import { Clock, MapPin, Navigation, IndianRupee } from "lucide-react";
import PowerMeter from "./PowerMeter";
import ConnectorChips from "./ConnectorChips";
import SaveButton from "./SaveButton";
import Badge from "../ui/Badge";
import { directionsUrl, formatDistance } from "../../lib/geo";

/**
 * Station summary used in lists. Hover/focus highlights the station on the map;
 * the title links to the full details page.
 */
export default function StationCard({
  station,
  distance,
  selected,
  onHover,
  onSelect,
  highlightConnectors = [],
  fromSearch,
  compact = false,
}) {
  const address = [station.address, station.city].filter(Boolean).join(", ");
  return (
    <article
      className={`cm-card ${selected ? "is-selected" : ""} ${compact ? "cm-card--compact" : ""}`}
      id={compact ? undefined : `station-${station.id}`}
      aria-labelledby={`station-${station.id}-title${compact ? "-peek" : ""}`}
      onMouseEnter={onHover ? () => onHover(station.id) : undefined}
      onMouseLeave={onHover ? () => onHover(null) : undefined}
      onFocus={onHover ? () => onHover(station.id) : undefined}
    >
      <div className="cm-card__top">
        <div className="cm-card__title">
          <h3 id={`station-${station.id}-title${compact ? "-peek" : ""}`}>
            <Link to={`/stations/${encodeURIComponent(station.id)}`} state={fromSearch ? { from: fromSearch } : undefined}>
              {station.name}
            </Link>
          </h3>
          <p className="cm-card__address">
            <MapPin size={14} aria-hidden="true" />
            {address || <span className="cm-not-provided">Address not provided</span>}
          </p>
        </div>
        <SaveButton station={station} />
      </div>

      <div className="cm-card__meta">
        <PowerMeter kw={station.maxPowerKw} />
        {distance !== null && distance !== undefined && (
          <span className="cm-card__distance cm-num">{formatDistance(distance)} away</span>
        )}
        {station.network && <Badge tone="outline">{station.network}</Badge>}
        {station.demo && <Badge tone="demo">Sample data</Badge>}
      </div>

      <ConnectorChips connectors={station.connectors} highlight={highlightConnectors} />

      {!compact && (
        <dl className="cm-card__facts">
          <div>
            <dt>
              <IndianRupee size={14} aria-hidden="true" />
              <span className="cm-visually-hidden">Price</span>
            </dt>
            <dd>{station.pricing || <span className="cm-not-provided">Pricing not listed</span>}</dd>
          </div>
          <div>
            <dt>
              <Clock size={14} aria-hidden="true" />
              <span className="cm-visually-hidden">Hours</span>
            </dt>
            <dd>{station.hours || <span className="cm-not-provided">Hours not listed</span>}</dd>
          </div>
        </dl>
      )}

      <div className="cm-card__actions">
        <Link
          className="cm-btn cm-btn--dark cm-btn--sm"
          to={`/stations/${encodeURIComponent(station.id)}`}
          state={fromSearch ? { from: fromSearch } : undefined}
        >
          View details
        </Link>
        <a
          className="cm-btn cm-btn--secondary cm-btn--sm"
          href={directionsUrl(station)}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Navigation size={15} aria-hidden="true" />
          <span>Directions</span>
        </a>
        {onSelect && station.hasLocation && (
          <button type="button" className="cm-btn cm-btn--ghost cm-btn--sm cm-card__show" onClick={() => onSelect(station.id)}>
            Show on map
          </button>
        )}
      </div>
    </article>
  );
}

export function StationCardSkeleton() {
  return (
    <div className="cm-card cm-card--skeleton" aria-hidden="true">
      <span className="cm-skeleton" style={{ width: "62%", height: 20, borderRadius: 6 }} />
      <span className="cm-skeleton" style={{ width: "80%", height: 14, borderRadius: 6 }} />
      <span className="cm-skeleton" style={{ width: "45%", height: 14, borderRadius: 6 }} />
      <div style={{ display: "flex", gap: 8 }}>
        <span className="cm-skeleton" style={{ width: 96, height: 30, borderRadius: 999 }} />
        <span className="cm-skeleton" style={{ width: 96, height: 30, borderRadius: 999 }} />
      </div>
    </div>
  );
}
