import React, { useRef, useState } from "react";
import { Plus, Trash2, LocateFixed, CheckCircle2 } from "lucide-react";
import { submitStation } from "../api/stations";
import { CONNECTOR_TYPES } from "../lib/charging";
import Field from "../components/ui/Field";
import Button from "../components/ui/Button";
import { Alert } from "../components/ui/Feedback";

const EMPTY = {
  stationName: "",
  address: "",
  city: "",
  latitude: "",
  longitude: "",
  connectors: [{ type: "CCS2", powerKw: "", count: "1" }],
  pricing: "",
  hours: "",
  contactName: "",
  contactEmail: "",
  contactPhone: "",
  notes: "",
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+\d][\d\s-]{6,18}$/;
const num = (v) => (v === "" || v === null || !Number.isFinite(Number(v)) ? null : Number(v));

/** Mirrors the server's validation so most mistakes are caught before submitting. */
export function validateHostForm(v) {
  const e = {};
  if (v.stationName.trim().length < 3) e.stationName = "Enter the station name (at least 3 characters).";
  if (v.address.trim().length < 5) e.address = "Enter the street address.";
  if (v.city.trim().length < 2) e.city = "Enter the city.";
  const lat = num(v.latitude);
  const lng = num(v.longitude);
  if (lat === null || lat < -90 || lat > 90) e.latitude = "Latitude must be a number between -90 and 90.";
  if (lng === null || lng < -180 || lng > 180) e.longitude = "Longitude must be a number between -180 and 180.";
  const badConnector = v.connectors.some((c) => {
    const kw = num(c.powerKw);
    const count = num(c.count);
    return !c.type || kw === null || kw <= 0 || kw > 400 || count === null || count < 1 || count > 50;
  });
  if (!v.connectors.length || badConnector)
    e.connectors = "Each connector needs a power between 1 and 400 kW and a count between 1 and 50.";
  if (v.contactName.trim().length < 2) e.contactName = "Enter a contact name.";
  if (!EMAIL_RE.test(v.contactEmail.trim())) e.contactEmail = "Enter a valid email address.";
  if (v.contactPhone.trim() && !PHONE_RE.test(v.contactPhone.trim())) e.contactPhone = "Enter a valid phone number.";
  return e;
}

const FIELD_ORDER = [
  "stationName",
  "address",
  "city",
  "latitude",
  "longitude",
  "connectors",
  "contactName",
  "contactEmail",
  "contactPhone",
];

export default function HostStationForm() {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | submitting | success | error
  const [serverError, setServerError] = useState(null);
  const [result, setResult] = useState(null);
  const [geoState, setGeoState] = useState({ status: "idle", message: null });
  const formRef = useRef(null);

  const set = (key) => (e) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
  };
  const setConnector = (i, key, value) => {
    setValues((v) => ({ ...v, connectors: v.connectors.map((c, idx) => (idx === i ? { ...c, [key]: value } : c)) }));
    if (errors.connectors) setErrors((er) => ({ ...er, connectors: undefined }));
  };

  const focusFirstError = (errs) => {
    const first = FIELD_ORDER.find((k) => errs[k]);
    if (!first || !formRef.current) return;
    const el = formRef.current.querySelector(`[name="${first}"]`);
    if (el) el.focus();
  };

  const fillFromLocation = () => {
    if (!("geolocation" in navigator)) {
      setGeoState({ status: "error", message: "This browser can't share its location. Enter coordinates manually." });
      return;
    }
    setGeoState({ status: "locating", message: null });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setValues((v) => ({ ...v, latitude: pos.coords.latitude.toFixed(6), longitude: pos.coords.longitude.toFixed(6) }));
        setErrors((er) => ({ ...er, latitude: undefined, longitude: undefined }));
        setGeoState({
          status: "ready",
          message: "Coordinates filled from your current location. Make sure you're at the station.",
        });
      },
      () => setGeoState({ status: "error", message: "Couldn't get your location. Enter the coordinates manually." }),
      { timeout: 12000 },
    );
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const errs = validateHostForm(values);
    setErrors(errs);
    setServerError(null);
    if (Object.keys(errs).length) {
      focusFirstError(errs);
      return;
    }
    setStatus("submitting");
    try {
      const payload = {
        ...values,
        connectors: values.connectors.map((c) => ({ type: c.type, powerKw: Number(c.powerKw), count: Number(c.count) })),
      };
      const data = await submitStation(payload);
      setResult(data);
      setStatus("success");
    } catch (err) {
      setStatus("error");
      if (err.fields) {
        setErrors(err.fields);
        focusFirstError(err.fields);
      }
      setServerError(
        err.status === 404
          ? "The station service doesn't accept submissions yet. Please try again later."
          : err.message || "Something went wrong. Please try again.",
      );
    }
  };

  if (status === "success") {
    return (
      <div className="cm-host-success" role="status">
        <CheckCircle2 size={32} aria-hidden="true" />
        <h3>Thanks — your station was submitted</h3>
        <p>
          We'll review <strong>{values.stationName}</strong> and contact you at <strong>{values.contactEmail}</strong> if we need
          anything else. It will appear in search once approved.
        </p>
        {result && result.id && (
          <p className="cm-host-success__ref">
            Reference: <code>{result.id}</code>
          </p>
        )}
        <Button
          variant="secondary"
          onClick={() => {
            setValues(EMPTY);
            setResult(null);
            setStatus("idle");
          }}
        >
          Submit another station
        </Button>
      </div>
    );
  }

  return (
    <form ref={formRef} className="cm-host-form" noValidate onSubmit={onSubmit} aria-describedby="host-form-note">
      <p id="host-form-note" className="cm-host-form__note">
        Fields marked optional can be left blank. Everything else is required.
      </p>

      <fieldset>
        <legend>Station</legend>
        <Field label="Station name" error={errors.stationName}>
          <input name="stationName" value={values.stationName} onChange={set("stationName")} autoComplete="organization" />
        </Field>
        <Field label="Street address" error={errors.address}>
          <input name="address" value={values.address} onChange={set("address")} autoComplete="street-address" />
        </Field>
        <Field label="City" error={errors.city}>
          <input name="city" value={values.city} onChange={set("city")} autoComplete="address-level2" />
        </Field>
        <div className="cm-host-form__pair">
          <Field label="Latitude" error={errors.latitude} hint="e.g. 19.8762">
            <input name="latitude" inputMode="decimal" value={values.latitude} onChange={set("latitude")} />
          </Field>
          <Field label="Longitude" error={errors.longitude} hint="e.g. 75.3433">
            <input name="longitude" inputMode="decimal" value={values.longitude} onChange={set("longitude")} />
          </Field>
        </div>
        <div className="cm-host-form__geo">
          <Button
            variant="secondary"
            size="sm"
            icon={LocateFixed}
            loading={geoState.status === "locating"}
            onClick={fillFromLocation}
          >
            {geoState.status === "locating" ? "Locating…" : "Use my current location"}
          </Button>
          {geoState.message && (
            <p className={`cm-field__${geoState.status === "error" ? "error" : "hint"}`} role="status">
              {geoState.message}
            </p>
          )}
        </div>
      </fieldset>

      <fieldset>
        <legend>Connectors</legend>
        <div className="cm-connector-rows">
          {values.connectors.map((c, i) => (
            <div className="cm-connector-row" key={i}>
              <label>
                <span>Type</span>
                <select
                  className="cm-input"
                  name={i === 0 ? "connectors" : undefined}
                  value={c.type}
                  onChange={(e) => setConnector(i, "type", e.target.value)}
                >
                  {CONNECTOR_TYPES.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
              <label>
                <span>Power (kW)</span>
                <input
                  className="cm-input"
                  inputMode="decimal"
                  value={c.powerKw}
                  onChange={(e) => setConnector(i, "powerKw", e.target.value)}
                />
              </label>
              <label>
                <span>Count</span>
                <input
                  className="cm-input"
                  inputMode="numeric"
                  value={c.count}
                  onChange={(e) => setConnector(i, "count", e.target.value)}
                />
              </label>
              <button
                type="button"
                className="cm-btn cm-btn--ghost cm-btn--sm cm-connector-row__remove"
                aria-label={`Remove connector ${i + 1}`}
                disabled={values.connectors.length === 1}
                onClick={() => setValues((v) => ({ ...v, connectors: v.connectors.filter((_, idx) => idx !== i) }))}
              >
                <Trash2 size={16} aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
        {errors.connectors && (
          <p className="cm-field__error" role="alert">
            {errors.connectors}
          </p>
        )}
        {values.connectors.length < 10 && (
          <Button
            variant="ghost"
            size="sm"
            icon={Plus}
            onClick={() =>
              setValues((v) => ({ ...v, connectors: [...v.connectors, { type: "Type 2", powerKw: "", count: "1" }] }))
            }
          >
            Add another connector
          </Button>
        )}
        <div className="cm-host-form__pair">
          <Field label="Pricing" optional hint="e.g. ₹18/kWh">
            <input name="pricing" value={values.pricing} onChange={set("pricing")} />
          </Field>
          <Field label="Opening hours" optional hint="e.g. Open 24 hours">
            <input name="hours" value={values.hours} onChange={set("hours")} />
          </Field>
        </div>
      </fieldset>

      <fieldset>
        <legend>Contact</legend>
        <Field label="Your name" error={errors.contactName}>
          <input name="contactName" value={values.contactName} onChange={set("contactName")} autoComplete="name" />
        </Field>
        <div className="cm-host-form__pair">
          <Field label="Email" error={errors.contactEmail}>
            <input
              name="contactEmail"
              type="email"
              value={values.contactEmail}
              onChange={set("contactEmail")}
              autoComplete="email"
            />
          </Field>
          <Field label="Phone" optional error={errors.contactPhone}>
            <input name="contactPhone" type="tel" value={values.contactPhone} onChange={set("contactPhone")} autoComplete="tel" />
          </Field>
        </div>
        <Field label="Anything else we should know?" optional>
          <textarea name="notes" value={values.notes} onChange={set("notes")} maxLength={1000} />
        </Field>
      </fieldset>

      {serverError && (
        <Alert tone="error" title="Your station wasn't submitted">
          {serverError}
        </Alert>
      )}

      <Button type="submit" size="lg" loading={status === "submitting"} className="cm-host-form__submit">
        {status === "submitting" ? "Submitting…" : "Submit station for review"}
      </Button>
    </form>
  );
}
