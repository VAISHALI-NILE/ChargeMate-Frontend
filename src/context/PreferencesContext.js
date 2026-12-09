import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const PreferencesContext = createContext(null);
const SAVED_KEY = "chargemate.savedStations";
const VEHICLE_KEY = "chargemate.vehicleConnectors";

function readList(key) {
  try {
    const value = JSON.parse(window.localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value.filter((v) => typeof v === "string") : [];
  } catch {
    return [];
  }
}

function writeList(key, list) {
  try {
    window.localStorage.setItem(key, JSON.stringify(list));
  } catch {
    /* storage full or blocked — keep in memory for this session */
  }
}

/** Saved stations and the driver's vehicle connectors, stored in this browser only. */
export function PreferencesProvider({ children }) {
  const [saved, setSaved] = useState(() => readList(SAVED_KEY));
  const [vehicleConnectors, setVehicleConnectorsState] = useState(() => readList(VEHICLE_KEY));

  useEffect(() => writeList(SAVED_KEY, saved), [saved]);
  useEffect(() => writeList(VEHICLE_KEY, vehicleConnectors), [vehicleConnectors]);

  // Keep multiple tabs in sync.
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === SAVED_KEY) setSaved(readList(SAVED_KEY));
      if (e.key === VEHICLE_KEY) setVehicleConnectorsState(readList(VEHICLE_KEY));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const toggleSaved = useCallback(
    (id) => setSaved((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id])),
    [],
  );
  const setVehicleConnectors = useCallback((list) => setVehicleConnectorsState([...new Set(list)]), []);

  const value = useMemo(
    () => ({ saved, isSaved: (id) => saved.includes(id), toggleSaved, vehicleConnectors, setVehicleConnectors }),
    [saved, toggleSaved, vehicleConnectors, setVehicleConnectors],
  );
  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) throw new Error("usePreferences must be used inside <PreferencesProvider>");
  return ctx;
}
