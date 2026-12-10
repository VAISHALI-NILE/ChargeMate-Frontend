import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal, List, Map as MapIcon, SearchX, PlugZap, X } from "lucide-react";
import { useStations } from "../context/StationsContext";
import { usePreferences } from "../context/PreferencesContext";
import { useGeolocation } from "../hooks/useGeolocation";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { useMediaQuery } from "../hooks/useMediaQuery";
import {
  applyFilters,
  activeFilterCount,
  EMPTY_FILTERS,
  filterOptions,
  filtersFromParams,
  paramsFromFilters,
} from "../lib/filters";
import SearchBar from "../components/stations/SearchBar";
import FilterPanel from "../components/stations/FilterPanel";
import StationCard, { StationCardSkeleton } from "../components/stations/StationCard";
import LazyStationMap from "../components/stations/LazyStationMap";
import Button from "../components/ui/Button";
import { Alert, EmptyState } from "../components/ui/Feedback";
import "./find.css";

const WIDE = "(min-width: 1024px)";
// Cards rendered at a time; the map always shows every result.
const PAGE_SIZE = 40;
const isWide = () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(WIDE).matches;

export function StationsLoadError({ error, onRetry, onDemo }) {
  return (
    <Alert
      tone="error"
      title="Station data couldn't be loaded"
      actions={
        <>
          <Button variant="dark" size="sm" onClick={onRetry}>
            Try again
          </Button>
          <Button variant="secondary" size="sm" onClick={onDemo}>
            Browse demo stations
          </Button>
        </>
      }
    >
      {error ? error.message : "Something went wrong."} Demo mode shows fictional sample stations so you can explore the app.
    </Alert>
  );
}

export default function FindStationsPage() {
  useDocumentTitle("Find charging stations");
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => filtersFromParams(params), [params]);
  const [draft, setDraft] = useState(filters.q);
  const { stations, status, isLoading, error, retry, switchToDemo } = useStations();
  const { vehicleConnectors } = usePreferences();
  const geo = useGeolocation();
  const [selectedId, setSelectedId] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);
  const [view, setView] = useState("list");
  const [filtersOpen, setFiltersOpen] = useState(isWide);
  const listRef = useRef(null);
  const mapRef = useRef(null);
  const wide = useMediaQuery(WIDE);

  // On small screens the map view takes the whole viewport below the header.
  useEffect(() => {
    if (!wide && view === "map" && mapRef.current && mapRef.current.scrollIntoView) mapRef.current.scrollIntoView();
  }, [view, wide]);

  // "Near me" from the home page arrives as ?near=1.
  const wantsNear = params.get("near") === "1";
  useEffect(() => {
    if (wantsNear && geo.status === "idle") geo.request();
  }, [wantsNear, geo]);

  useEffect(() => setDraft(filters.q), [filters.q]);

  const update = useCallback(
    (next) => {
      const p = paramsFromFilters(next);
      if (wantsNear) p.set("near", "1");
      setParams(p, { replace: true });
      setSelectedId(null);
    },
    [setParams, wantsNear],
  );

  const origin = geo.coords;
  const options = useMemo(() => filterOptions(stations), [stations]);
  const results = useMemo(() => applyFilters(stations, filters, origin), [stations, filters, origin]);
  const resultStations = useMemo(() => results.map((r) => r.station), [results]);
  const [limit, setLimit] = useState(PAGE_SIZE);
  useEffect(() => setLimit(PAGE_SIZE), [results]);
  const visible = results.slice(0, limit);
  const hasOpenData = useMemo(() => stations.some((s) => s.source && s.source.isOpenChargeMap), [stations]);
  const count = activeFilterCount(filters);
  const fromSearch = params.toString() ? `?${params.toString()}` : "";

  const locate = () => {
    if (geo.coords) {
      geo.clear();
      const p = new URLSearchParams(params);
      p.delete("near");
      setParams(p, { replace: true });
    } else {
      geo.request();
    }
  };

  const selectFromMap = (id) => {
    setSelectedId(id);
    // Make sure the card exists before scrolling to it.
    const index = results.findIndex((r) => r.station.id === id);
    if (index >= limit) setLimit(Math.ceil((index + 1) / PAGE_SIZE) * PAGE_SIZE);
    requestAnimationFrame(() => {
      const el = document.getElementById(`station-${id}`);
      if (el && view === "list") el.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  };

  const selectFromList = (id) => {
    setSelectedId(id);
    setView("map");
  };

  const selectedStation = resultStations.find((s) => s.id === selectedId);

  return (
    <div className={`cm-find cm-find--${view}`}>
      <section className="cm-find__panel" aria-label="Search and results">
        <div className="cm-find__controls">
          <h1 className="cm-find__title">Find a charger</h1>
          <SearchBar
            value={draft}
            onChange={setDraft}
            onSubmit={(q) => update({ ...filters, q: q.trim() })}
            stations={stations}
            onLocate={locate}
            locating={geo.status === "locating"}
          />
          {geo.error && (
            <Alert tone="warning" className="cm-find__geo">
              {geo.error}
            </Alert>
          )}
          {geo.coords && (
            <p className="cm-find__near">
              Sorted by distance from your location.{" "}
              <button type="button" className="cm-linkbtn" onClick={locate}>
                Stop using location
              </button>
            </p>
          )}

          <div className="cm-find__bar">
            <button
              type="button"
              className={`cm-btn cm-btn--secondary cm-btn--sm ${filtersOpen ? "is-on" : ""}`}
              aria-expanded={filtersOpen}
              aria-controls="cm-filter-panel"
              onClick={() => setFiltersOpen((o) => !o)}
            >
              <SlidersHorizontal size={16} aria-hidden="true" />
              <span>Filters{count > 0 ? ` (${count})` : ""}</span>
            </button>
            <label className="cm-find__sort">
              <span className="cm-visually-hidden">Sort results</span>
              <select className="cm-input" value={filters.sort} onChange={(e) => update({ ...filters, sort: e.target.value })}>
                <option value="relevance">{origin ? "Nearest first" : "Best match"}</option>
                <option value="power">Highest power</option>
                <option value="name">Name A–Z</option>
                {origin && <option value="distance">Distance</option>}
              </select>
            </label>
          </div>

          <div id="cm-filter-panel" hidden={!filtersOpen} className="cm-find__filters">
            <FilterPanel
              filters={filters}
              options={options}
              activeCount={count}
              vehicleConnectors={vehicleConnectors}
              onChange={update}
              onClear={() => update({ ...EMPTY_FILTERS, q: filters.q, sort: filters.sort })}
            />
          </div>
        </div>

        <div className="cm-find__results" ref={listRef}>
          <p className="cm-find__count" aria-live="polite">
            {isLoading
              ? "Loading stations…"
              : status === "ready" && (
                  <>
                    <strong className="cm-num" data-testid="result-count">
                      {results.length}
                    </strong>{" "}
                    {results.length === 1 ? "station" : "stations"}
                    {filters.q && <> matching “{filters.q}”</>}
                  </>
                )}
          </p>

          {isLoading && (
            <div className="cm-find__list">
              {status === "slow" && (
                <Alert tone="info" title="Waking up the station service…">
                  The server sleeps when idle, so the first load can take up to a minute.
                </Alert>
              )}
              {[0, 1, 2].map((i) => (
                <StationCardSkeleton key={i} />
              ))}
            </div>
          )}

          {status === "error" && <StationsLoadError error={error} onRetry={retry} onDemo={switchToDemo} />}

          {status === "ready" && stations.length === 0 && (
            <EmptyState icon={PlugZap} title="No stations listed yet" actions={<Button to="/business">Host a station</Button>}>
              The station directory is empty right now. Know a charger that should be here? Hosts can submit their station.
            </EmptyState>
          )}

          {status === "ready" && stations.length > 0 && results.length === 0 && (
            <EmptyState
              icon={SearchX}
              title="No stations match"
              actions={
                <>
                  {count > 0 && (
                    <Button variant="dark" size="sm" onClick={() => update({ ...EMPTY_FILTERS, q: filters.q })}>
                      Clear filters
                    </Button>
                  )}
                  {filters.q && (
                    <Button variant="secondary" size="sm" onClick={() => update({ ...filters, q: "" })}>
                      Clear search
                    </Button>
                  )}
                </>
              }
            >
              Try a nearby area, a different connector or a lower charging speed.
            </EmptyState>
          )}

          {status === "ready" && results.length > 0 && (
            <ol className="cm-find__list" aria-label="Charging stations">
              {visible.map(({ station, distance }) => (
                <li key={station.id}>
                  <StationCard
                    station={station}
                    distance={distance}
                    selected={station.id === selectedId}
                    onHover={setHoveredId}
                    onSelect={selectFromList}
                    highlightConnectors={vehicleConnectors}
                    fromSearch={fromSearch}
                  />
                </li>
              ))}
            </ol>
          )}

          {status === "ready" && results.length > limit && (
            <div className="cm-find__more">
              <Button variant="secondary" onClick={() => setLimit((n) => n + PAGE_SIZE)}>
                Show more stations
              </Button>
              <span className="cm-num">
                Showing {limit} of {results.length}
              </span>
            </div>
          )}

          {status === "ready" && hasOpenData && (
            <p className="cm-find__credit">
              Station data from{" "}
              <a href="https://openchargemap.org" target="_blank" rel="noopener noreferrer">
                Open Charge Map
              </a>{" "}
              contributors (CC BY 4.0) and ChargeMate hosts. Statuses are not live.
            </p>
          )}
        </div>
      </section>

      <button type="button" className="cm-find__viewtoggle" onClick={() => setView((v) => (v === "list" ? "map" : "list"))}>
        {view === "list" ? <MapIcon size={18} aria-hidden="true" /> : <List size={18} aria-hidden="true" />}
        {view === "list" ? "Show map" : "Show list"}
      </button>

      <section className="cm-find__map" aria-label="Map" ref={mapRef}>
        <LazyStationMap
          stations={resultStations}
          selectedId={selectedId}
          hoveredId={hoveredId}
          onSelect={selectFromMap}
          userLocation={origin}
          resizeKey={`${view}-${wide}`}
          fromSearch={fromSearch}
          popups={wide}
        />
        {selectedStation && view === "map" && (
          <div className="cm-find__peek">
            <button
              type="button"
              className="cm-find__peek-close"
              aria-label="Close station preview"
              onClick={() => setSelectedId(null)}
            >
              <X size={16} aria-hidden="true" />
            </button>
            <StationCard station={selectedStation} highlightConnectors={vehicleConnectors} fromSearch={fromSearch} compact />
          </div>
        )}
      </section>
    </div>
  );
}
