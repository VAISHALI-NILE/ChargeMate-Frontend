import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, PlugZap, Zap, Navigation, Building2 } from "lucide-react";
import { useStations } from "../context/StationsContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { CONNECTORS } from "../lib/charging";
import { filterOptions } from "../lib/filters";
import SearchBar from "../components/stations/SearchBar";
import LazyStationMap from "../components/stations/LazyStationMap";
import Button from "../components/ui/Button";
import { Skeleton } from "../components/ui/Feedback";
import "./home.css";

const QUICK_CONNECTORS = ["CCS2", "Type 2", "CHAdeMO", "Bharat AC-001"];

export const CHARGING_STEPS = [
  { title: "Find a compatible charger", text: "Search by area and filter by your car's connector and the speed you need." },
  {
    title: "Plug in and start",
    text: "Connect the cable, then start the session with the operator's app, RFID card or QR code.",
  },
  { title: "Charge up and go", text: "Unplug when you have enough range. Move your car so the next driver can charge." },
];

function NetworkSnapshot() {
  const { stations, isLoading, status, source } = useStations();
  const stats = useMemo(() => {
    const opts = filterOptions(stations);
    return {
      stations: stations.length,
      cities: new Set(stations.map((s) => s.city).filter(Boolean)).size,
      fast: stations.filter((s) => s.maxPowerKw !== null && s.maxPowerKw > 22).length,
      connectors: opts.connectors.length,
    };
  }, [stations]);

  if (isLoading) {
    return (
      <div className="cm-snapshot" aria-label="Loading station overview">
        {[0, 1, 2].map((i) => (
          <div key={i}>
            <Skeleton width={56} height={28} />
            <Skeleton width={90} height={12} />
          </div>
        ))}
      </div>
    );
  }
  if (status !== "ready" || !stations.length) return null;
  return (
    <dl className="cm-snapshot">
      <div>
        <dt>{source === "demo" ? "Sample stations" : "Stations listed"}</dt>
        <dd className="cm-num">{stats.stations}</dd>
      </div>
      {stats.cities > 0 && (
        <div>
          <dt>{stats.cities === 1 ? "City" : "Cities"}</dt>
          <dd className="cm-num">{stats.cities}</dd>
        </div>
      )}
      {stats.fast > 0 && (
        <div>
          <dt>DC fast sites</dt>
          <dd className="cm-num">{stats.fast}</dd>
        </div>
      )}
    </dl>
  );
}

export default function HomePage() {
  useDocumentTitle(null);
  const navigate = useNavigate();
  const { stations, status } = useStations();
  const [q, setQ] = useState("");

  return (
    <>
      <section className="cm-hero">
        <div className="cm-container cm-hero__inner">
          <div className="cm-hero__copy">
            <span className="cm-eyebrow">EV charging, simplified</span>
            <h1>
              Find a charger that <em>fits your EV.</em>
            </h1>
            <p className="cm-hero__lede">
              Search stations by area, check connector compatibility and charging speed, and get directions in one tap.
            </p>
            <SearchBar
              size="lg"
              value={q}
              onChange={setQ}
              stations={stations}
              onSubmit={(text) => navigate(text.trim() ? `/stations?q=${encodeURIComponent(text.trim())}` : "/stations")}
              onLocate={() => navigate("/stations?near=1")}
              submitLabel="Find chargers"
              placeholder="Search by area, city or station"
            />
            <div className="cm-hero__quick">
              <span>Popular connectors:</span>
              {QUICK_CONNECTORS.map((c) => (
                <Link key={c} to={`/stations?connector=${encodeURIComponent(c)}`} className="cm-hero__pill">
                  {c}
                </Link>
              ))}
            </div>
            <NetworkSnapshot />
          </div>

          <div className="cm-hero__visual">
            <div className="cm-hero__map">
              {status === "ready" && stations.length > 0 ? (
                <LazyStationMap stations={stations} interactive={false} label="Preview map of listed stations" />
              ) : (
                <div className="cm-map cm-map--loading" />
              )}
              <Link to="/stations" className="cm-hero__map-cta">
                Open the full map <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="cm-section" aria-labelledby="plug-h">
        <div className="cm-container">
          <div className="cm-section-head">
            <div>
              <span className="cm-eyebrow">Know your plug</span>
              <h2 id="plug-h">Connector compatibility, at a glance</h2>
              <p>
                Your car's charging inlet decides where you can charge. Filter by your connector so you only see stations that
                work.
              </p>
            </div>
            <Button to="/how-to-charge#connectors" variant="secondary" iconRight={ArrowRight}>
              Full connector guide
            </Button>
          </div>
          <ul className="cm-plug-grid">
            {QUICK_CONNECTORS.map((type) => (
              <li key={type}>
                <Link to={`/stations?connector=${encodeURIComponent(type)}`} className="cm-plug">
                  <span className={`cm-plug__current cm-plug__current--${CONNECTORS[type].current.toLowerCase()}`}>
                    {CONNECTORS[type].current}
                  </span>
                  <h3>{type}</h3>
                  <p>{CONNECTORS[type].summary}</p>
                  <span className="cm-plug__cta">
                    Find {type} stations <ArrowRight size={14} aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="cm-section cm-section--tint" aria-labelledby="how-h">
        <div className="cm-container">
          <div className="cm-section-head">
            <div>
              <span className="cm-eyebrow">How it works</span>
              <h2 id="how-h">Three steps to a full battery</h2>
            </div>
            <Button to="/how-to-charge" variant="secondary" iconRight={ArrowRight}>
              Step-by-step guide
            </Button>
          </div>
          <ol className="cm-steps">
            {CHARGING_STEPS.map((s, i) => {
              const Icon = [Navigation, PlugZap, Zap][i];
              return (
                <li key={s.title} className="cm-step">
                  <span className="cm-step__num cm-num">0{i + 1}</span>
                  <Icon size={22} aria-hidden="true" className="cm-step__icon" />
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="cm-section" aria-labelledby="host-h">
        <div className="cm-container">
          <div className="cm-host-cta">
            <div>
              <Building2 size={28} aria-hidden="true" className="cm-host-cta__icon" />
              <h2 id="host-h">Have parking space? Host EV charging.</h2>
              <p>
                List your charging station on ChargeMate so drivers nearby can find it, check compatibility and get directions.
              </p>
            </div>
            <div className="cm-host-cta__actions">
              <Button to="/business#host-form" size="lg">
                List your station
              </Button>
              <Button to="/business" variant="ghost" size="lg" className="cm-host-cta__ghost">
                Learn about hosting
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
