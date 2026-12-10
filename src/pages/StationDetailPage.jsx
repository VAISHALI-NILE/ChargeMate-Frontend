import React, { useMemo, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Navigation,
  Phone,
  Globe,
  Mail,
  Clock,
  IndianRupee,
  MapPin,
  Link2,
  Star,
  Info,
  CheckCircle2,
  XCircle,
  Car,
  DoorOpen,
  Database,
} from "lucide-react";
import { useStations } from "../context/StationsContext";
import { usePreferences } from "../context/PreferencesContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { CONNECTORS, currentFor, formatKw, speedLabel } from "../lib/charging";
import { directionsUrl, distanceKm, formatDistance, fullAddress } from "../lib/geo";
import PowerMeter from "../components/stations/PowerMeter";
import SaveButton from "../components/stations/SaveButton";
import LazyStationMap from "../components/stations/LazyStationMap";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import { EmptyState, NotProvided, Skeleton } from "../components/ui/Feedback";
import { StationsLoadError } from "./FindStationsPage";
import "./detail.css";

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

/** Credits the dataset a station came from, as its licence requires, and links back to it. */
function SourcePanel({ source }) {
  return (
    <section className="cm-panel cm-source" aria-labelledby="source-h">
      <h2 id="source-h">
        <Database size={18} aria-hidden="true" /> Where this information comes from
      </h2>
      <p>
        {source.isOpenChargeMap ? (
          <>
            Listed on <a href="https://openchargemap.org" target="_blank" rel="noopener noreferrer">Open Charge Map</a>
            {source.provider !== "Open Charge Map" && <> by {source.provider}</>}.
          </>
        ) : (
          <>Provided by {source.provider}.</>
        )}{" "}
        {source.license && <span className="cm-source__license">{source.license}.</span>}
      </p>
      {source.verifiedAt && <p className="cm-panel__empty">Last confirmed by the source on {formatDate(source.verifiedAt)}. This is not a live status.</p>}
      {source.url && (
        <a href={source.url} target="_blank" rel="noopener noreferrer" className="cm-panel__link">
          {source.isOpenChargeMap ? "View or correct this station on Open Charge Map" : "View the original record"}
        </a>
      )}
    </section>
  );
}

function CopyLinkButton() {
  const [state, setState] = useState("idle");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setState("copied");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2500);
  };
  return (
    <>
      <Button variant="ghost" size="sm" icon={Link2} onClick={copy}>
        {state === "copied" ? "Link copied" : state === "failed" ? "Couldn't copy" : "Copy link"}
      </Button>
      <span className="cm-visually-hidden" aria-live="polite">
        {state === "copied" ? "Link copied to clipboard" : state === "failed" ? "Copying failed" : ""}
      </span>
    </>
  );
}

function Compatibility({ station, vehicleConnectors }) {
  if (!station.connectors.length) return null;
  if (!vehicleConnectors.length) {
    return (
      <p className="cm-compat cm-compat--unset">
        <Car size={18} aria-hidden="true" />
        <span>
          <Link to="/saved#vehicle">Add your vehicle's connector</Link> to check compatibility at a glance.
        </span>
      </p>
    );
  }
  const matches = [...new Set(station.connectors.filter((c) => vehicleConnectors.includes(c.type)).map((c) => c.type))];
  return matches.length ? (
    <p className="cm-compat cm-compat--yes">
      <CheckCircle2 size={18} aria-hidden="true" />
      <span>
        <strong>Fits your vehicle</strong> via {matches.join(", ")}.
      </span>
    </p>
  ) : (
    <p className="cm-compat cm-compat--no">
      <XCircle size={18} aria-hidden="true" />
      <span>
        <strong>No matching connector</strong> for your vehicle ({vehicleConnectors.join(", ")}). An adapter may be required —
        check with your manufacturer.
      </span>
    </p>
  );
}

function DetailSkeleton() {
  return (
    <div className="cm-container cm-detail" aria-busy="true" aria-label="Loading station">
      <div className="cm-detail__main">
        <Skeleton width="40%" height={14} />
        <Skeleton width="70%" height={36} />
        <Skeleton width="55%" height={16} />
        <Skeleton height={180} radius={18} />
      </div>
      <Skeleton height={320} radius={18} />
    </div>
  );
}

export default function StationDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const { getStation, stations, status, isLoading, error, retry, switchToDemo } = useStations();
  const { vehicleConnectors } = usePreferences();
  const station = getStation(id);
  useDocumentTitle(station ? station.name : "Station details");
  const backTo = `/stations${(location.state && location.state.from) || ""}`;

  const nearby = useMemo(() => {
    if (!station || !station.hasLocation) return [];
    return stations
      .filter((s) => s.id !== station.id && s.hasLocation)
      .map((s) => ({ station: s, distance: distanceKm(station, s) }))
      .filter((r) => r.distance <= 30)
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 3);
  }, [station, stations]);

  if (isLoading) return <DetailSkeleton />;
  if (status === "error") {
    return (
      <div className="cm-container cm-detail-state">
        <StationsLoadError error={error} onRetry={retry} onDemo={switchToDemo} />
      </div>
    );
  }
  if (!station) {
    return (
      <div className="cm-container cm-detail-state">
        <EmptyState icon={MapPin} title="Station not found" actions={<Button to="/stations">Browse all stations</Button>}>
          This station may have been removed, or the link is incorrect.
        </EmptyState>
      </div>
    );
  }

  const address = fullAddress(station);
  const totalPoints = station.connectors.reduce((n, c) => n + (c.count || 0), 0);

  return (
    <div className="cm-container">
      <nav className="cm-detail__crumbs" aria-label="Breadcrumb">
        <Link to={backTo}>
          <ArrowLeft size={16} aria-hidden="true" /> Back to stations
        </Link>
      </nav>

      <div className="cm-detail">
        <div className="cm-detail__main">
          <header className="cm-detail__head">
            <div className="cm-detail__badges">
              {station.network && <Badge tone="dark">{station.network}</Badge>}
              {station.demo && <Badge tone="demo">Sample data — not a real station</Badge>}
            </div>
            <h1>{station.name}</h1>
            <p className="cm-detail__address">
              <MapPin size={16} aria-hidden="true" />
              {address || <NotProvided>Address not provided</NotProvided>}
            </p>
            <div className="cm-detail__summary">
              <PowerMeter kw={station.maxPowerKw} />
              {station.maxPowerKw !== null && <span className="cm-num">Up to {formatKw(station.maxPowerKw)}</span>}
              {totalPoints > 0 && <span className="cm-num">{totalPoints} charging points</span>}
              {station.rating && (
                <span className="cm-detail__rating">
                  <Star size={14} aria-hidden="true" /> {station.rating.score.toFixed(1)}
                  {station.rating.count ? <span className="cm-num"> ({station.rating.count} reviews)</span> : null}
                </span>
              )}
            </div>
            <div className="cm-detail__actions">
              <Button href={directionsUrl(station)} icon={Navigation}>
                Get directions
              </Button>
              {station.phone && (
                <Button href={`tel:${station.phone.replace(/\s+/g, "")}`} variant="secondary" icon={Phone}>
                  Call
                </Button>
              )}
              <SaveButton station={station} withLabel size="md" />
              <CopyLinkButton />
            </div>
          </header>

          <section className="cm-panel" aria-labelledby="connectors-h">
            <h2 id="connectors-h">Connectors</h2>
            <Compatibility station={station} vehicleConnectors={vehicleConnectors} />
            {station.connectors.length ? (
              <div className="cm-table-wrap">
                <table className="cm-table">
                  <thead>
                    <tr>
                      <th scope="col">Type</th>
                      <th scope="col">Current</th>
                      <th scope="col">Max power</th>
                      <th scope="col">Points</th>
                    </tr>
                  </thead>
                  <tbody>
                    {station.connectors.map((c, i) => (
                      <tr key={`${c.type}-${i}`} className={vehicleConnectors.includes(c.type) ? "is-match" : ""}>
                        <th scope="row">
                          {c.type}
                          {CONNECTORS[c.type] && <span className="cm-table__sub">{CONNECTORS[c.type].summary}</span>}
                        </th>
                        <td>{currentFor(c.type) || <NotProvided>—</NotProvided>}</td>
                        <td className="cm-num">
                          {c.powerKw !== null ? (
                            <>
                              {formatKw(c.powerKw)} <span className="cm-table__sub">{speedLabel(c.powerKw)}</span>
                            </>
                          ) : (
                            <NotProvided />
                          )}
                        </td>
                        <td className="cm-num">{c.count ?? <NotProvided>—</NotProvided>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="cm-panel__empty">
                Connector details aren't listed for this station. Call ahead or check on arrival before relying on it.
              </p>
            )}
            <Link to="/how-to-charge#connectors" className="cm-panel__link">
              Which connector does my car use?
            </Link>
          </section>

          <section className="cm-panel" aria-labelledby="info-h">
            <h2 id="info-h">Station information</h2>
            <dl className="cm-facts">
              <div>
                <dt>
                  <IndianRupee size={16} aria-hidden="true" /> Pricing
                </dt>
                <dd>{station.pricing || <NotProvided>Not listed</NotProvided>}</dd>
              </div>
              <div>
                <dt>
                  <Clock size={16} aria-hidden="true" /> Opening hours
                </dt>
                <dd>{station.hours || <NotProvided>Not listed</NotProvided>}</dd>
              </div>
              {station.access && (
                <div>
                  <dt>
                    <DoorOpen size={16} aria-hidden="true" /> Access
                  </dt>
                  <dd>{station.access}</dd>
                </div>
              )}
              <div>
                <dt>Amenities</dt>
                <dd>
                  {station.amenities.length ? (
                    <ul className="cm-tags">
                      {station.amenities.map((a) => (
                        <li key={a}>{a}</li>
                      ))}
                    </ul>
                  ) : (
                    <NotProvided />
                  )}
                </dd>
              </div>
              <div>
                <dt>Live availability</dt>
                <dd className="cm-facts__note">
                  <Info size={16} aria-hidden="true" />
                  Real-time charger status isn't available for this station. Check the operator's app or call ahead.
                </dd>
              </div>
            </dl>
          </section>

          <section className="cm-panel" aria-labelledby="contact-h">
            <h2 id="contact-h">Contact</h2>
            <dl className="cm-facts">
              <div>
                <dt>
                  <Phone size={16} aria-hidden="true" /> Phone
                </dt>
                <dd>
                  {station.phone ? <a href={`tel:${station.phone.replace(/\s+/g, "")}`}>{station.phone}</a> : <NotProvided />}
                </dd>
              </div>
              <div>
                <dt>
                  <Mail size={16} aria-hidden="true" /> Email
                </dt>
                <dd>{station.email ? <a href={`mailto:${station.email}`}>{station.email}</a> : <NotProvided />}</dd>
              </div>
              <div>
                <dt>
                  <Globe size={16} aria-hidden="true" /> Website
                </dt>
                <dd>
                  {station.website ? (
                    <a href={station.website} target="_blank" rel="noopener noreferrer">
                      {station.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
                    </a>
                  ) : (
                    <NotProvided />
                  )}
                </dd>
              </div>
            </dl>
          </section>

          {station.source && <SourcePanel source={station.source} />}
        </div>

        <aside className="cm-detail__aside">
          <div className="cm-detail__map">
            {station.hasLocation ? (
              <LazyStationMap stations={[station]} selectedId={station.id} label={`Location of ${station.name}`} />
            ) : (
              <EmptyState icon={MapPin} title="Location not provided">
                Use directions to search for this station by address.
              </EmptyState>
            )}
          </div>
          {station.hasLocation && (
            <p className="cm-detail__coords cm-num">
              {station.latitude.toFixed(5)}, {station.longitude.toFixed(5)}
            </p>
          )}

          {nearby.length > 0 && (
            <div className="cm-nearby">
              <h2>Nearby stations</h2>
              <ul>
                {nearby.map(({ station: s, distance }) => (
                  <li key={s.id}>
                    <Link to={`/stations/${encodeURIComponent(s.id)}`} state={location.state}>
                      <span className="cm-nearby__name">{s.name}</span>
                      <span className="cm-nearby__meta cm-num">
                        {formatDistance(distance)} · {s.maxPowerKw !== null ? formatKw(s.maxPowerKw) : "power not listed"}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
