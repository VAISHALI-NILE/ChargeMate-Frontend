import React from "react";
import { Check } from "lucide-react";
import { SPEEDS } from "../../lib/charging";

/** Connector, speed, network and hours filters. Only offers options present in the data. */
export default function FilterPanel({ filters, options, onChange, onClear, activeCount, vehicleConnectors = [] }) {
  const set = (patch) => onChange({ ...filters, ...patch });
  const toggleConnector = (type) =>
    set({
      connectors: filters.connectors.includes(type)
        ? filters.connectors.filter((c) => c !== type)
        : [...filters.connectors, type],
    });

  const hasVehicle = vehicleConnectors.length > 0;
  const vehicleActive =
    hasVehicle &&
    vehicleConnectors.length === filters.connectors.length &&
    vehicleConnectors.every((c) => filters.connectors.includes(c));

  return (
    <div className="cm-filters">
      <fieldset className="cm-filters__group">
        <legend>Connector</legend>
        <div className="cm-toggle-row">
          {hasVehicle && (
            <button
              type="button"
              className={`cm-toggle cm-toggle--vehicle ${vehicleActive ? "is-on" : ""}`}
              aria-pressed={vehicleActive}
              onClick={() => set({ connectors: vehicleActive ? [] : vehicleConnectors })}
            >
              {vehicleActive && <Check size={14} aria-hidden="true" />}
              Fits my vehicle
            </button>
          )}
          {options.connectors.map((type) => {
            const on = filters.connectors.includes(type);
            return (
              <button
                key={type}
                type="button"
                className={`cm-toggle ${on ? "is-on" : ""}`}
                aria-pressed={on}
                onClick={() => toggleConnector(type)}
              >
                {on && <Check size={14} aria-hidden="true" />}
                {type}
              </button>
            );
          })}
          {!options.connectors.length && <p className="cm-filters__none">No connector data available.</p>}
        </div>
      </fieldset>

      {options.hasPower && (
        <fieldset className="cm-filters__group">
          <legend>Charging speed</legend>
          <div className="cm-toggle-row">
            {SPEEDS.map((sp) => {
              const on = filters.speed === sp.id;
              return (
                <button
                  key={sp.id}
                  type="button"
                  className={`cm-toggle ${on ? "is-on" : ""}`}
                  aria-pressed={on}
                  onClick={() => set({ speed: on ? "" : sp.id })}
                  title={sp.hint}
                >
                  {on && <Check size={14} aria-hidden="true" />}
                  {sp.label} <span className="cm-toggle__sub">{sp.range}</span>
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      <div className="cm-filters__row">
        {options.networks.length > 1 && (
          <label className="cm-filters__select">
            <span>Network</span>
            <select className="cm-input" value={filters.network} onChange={(e) => set({ network: e.target.value })}>
              <option value="">All networks</option>
              {options.networks.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
        )}
        {options.hasHours && (
          <label className="cm-switch">
            <input type="checkbox" checked={filters.open24} onChange={(e) => set({ open24: e.target.checked })} />
            <span className="cm-switch__track" aria-hidden="true" />
            <span>Open 24 hours</span>
          </label>
        )}
        {activeCount > 0 && (
          <button type="button" className="cm-btn cm-btn--ghost cm-btn--sm cm-filters__clear" onClick={onClear}>
            Clear filters ({activeCount})
          </button>
        )}
      </div>
    </div>
  );
}
