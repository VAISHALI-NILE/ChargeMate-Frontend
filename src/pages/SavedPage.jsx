import React from "react";
import { Bookmark, Check } from "lucide-react";
import { useStations } from "../context/StationsContext";
import { usePreferences } from "../context/PreferencesContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { CONNECTORS, CONNECTOR_TYPES } from "../lib/charging";
import StationCard, { StationCardSkeleton } from "../components/stations/StationCard";
import Button from "../components/ui/Button";
import { EmptyState } from "../components/ui/Feedback";
import { StationsLoadError } from "./FindStationsPage";
import "./pages.css";

export default function SavedPage() {
  useDocumentTitle("Saved stations");
  const { stations, isLoading, status, error, retry, switchToDemo } = useStations();
  const { saved, toggleSaved, vehicleConnectors, setVehicleConnectors } = usePreferences();
  const savedStations = saved.map((id) => stations.find((s) => s.id === id)).filter(Boolean);
  const missing = status === "ready" ? saved.filter((id) => !stations.some((s) => s.id === id)) : [];

  const toggleConnector = (type) =>
    setVehicleConnectors(
      vehicleConnectors.includes(type) ? vehicleConnectors.filter((c) => c !== type) : [...vehicleConnectors, type],
    );

  return (
    <>
      <div className="cm-container cm-page-head">
        <span className="cm-eyebrow">Your ChargeMate</span>
        <h1>Saved stations & vehicle</h1>
        <p>Keep your regular chargers handy and tell us your car's connector to see compatible stations first.</p>
      </div>

      <div className="cm-container cm-saved">
        <section id="vehicle" className="cm-panel cm-vehicle" aria-labelledby="vehicle-h">
          <div>
            <h2 id="vehicle-h">My vehicle's connectors</h2>
            <p className="cm-panel__empty">
              Select every inlet your car supports. Most new EVs in India support CCS2 (DC) and Type 2 (AC).
            </p>
          </div>
          <div className="cm-toggle-row" role="group" aria-label="Vehicle connectors">
            {CONNECTOR_TYPES.map((type) => {
              const on = vehicleConnectors.includes(type);
              return (
                <button
                  key={type}
                  type="button"
                  className={`cm-toggle ${on ? "is-on" : ""}`}
                  aria-pressed={on}
                  onClick={() => toggleConnector(type)}
                  title={CONNECTORS[type].summary}
                >
                  {on && <Check size={14} aria-hidden="true" />}
                  {type} <span className="cm-toggle__sub">{CONNECTORS[type].current}</span>
                </button>
              );
            })}
          </div>
          {vehicleConnectors.length > 0 && (
            <div className="cm-vehicle__actions">
              <Button to={`/stations?connector=${encodeURIComponent(vehicleConnectors.join(","))}`} variant="dark" size="sm">
                Show compatible stations
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setVehicleConnectors([])}>
                Clear
              </Button>
            </div>
          )}
          <p className="cm-saved__note">Saved in this browser only — nothing is sent to our servers.</p>
        </section>

        <section aria-labelledby="saved-h">
          <h2 id="saved-h" className="cm-saved__h">
            Saved stations {saved.length > 0 && <span className="cm-num">({saved.length})</span>}
          </h2>

          {isLoading && saved.length > 0 && (
            <div className="cm-saved__grid">
              {saved.slice(0, 2).map((id) => (
                <StationCardSkeleton key={id} />
              ))}
            </div>
          )}

          {status === "error" && saved.length > 0 && <StationsLoadError error={error} onRetry={retry} onDemo={switchToDemo} />}

          {saved.length === 0 && (
            <EmptyState icon={Bookmark} title="No saved stations yet" actions={<Button to="/stations">Find stations</Button>}>
              Tap the bookmark on any station to keep it here for quick access.
            </EmptyState>
          )}

          {status === "ready" && savedStations.length > 0 && (
            <ul className="cm-saved__grid">
              {savedStations.map((s) => (
                <li key={s.id}>
                  <StationCard station={s} highlightConnectors={vehicleConnectors} />
                </li>
              ))}
            </ul>
          )}

          {missing.length > 0 && (
            <div className="cm-saved__missing">
              <p>
                {missing.length} saved {missing.length === 1 ? "station isn't" : "stations aren't"} in the current station list
                (it may have been removed, or was saved while viewing {status === "ready" ? "different" : "other"} data).
              </p>
              <Button variant="ghost" size="sm" onClick={() => missing.forEach((id) => toggleSaved(id))}>
                Remove {missing.length === 1 ? "it" : "them"}
              </Button>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
