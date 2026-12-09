import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { fetchStations } from "../api/stations";
import { demoStations } from "../data/demoStations";
import { FORCE_DEMO } from "../config";

const StationsContext = createContext(null);
const DEMO_KEY = "chargemate.demo";
const SLOW_AFTER_MS = 4000;

const readDemoFlag = () => {
  try {
    return window.sessionStorage.getItem(DEMO_KEY) === "1";
  } catch {
    return false;
  }
};
const writeDemoFlag = (on) => {
  try {
    if (on) window.sessionStorage.setItem(DEMO_KEY, "1");
    else window.sessionStorage.removeItem(DEMO_KEY);
  } catch {
    /* storage unavailable — demo mode lasts for this page view only */
  }
};

/**
 * Loads stations once for the whole app.
 * status: "loading" | "slow" (still loading after a few seconds) | "ready" | "error"
 * source: "live" | "demo"
 */
export function StationsProvider({ children }) {
  const [state, setState] = useState(() =>
    FORCE_DEMO || readDemoFlag()
      ? { status: "ready", stations: demoStations, source: "demo", localDemo: true, error: null }
      : { status: "loading", stations: [], source: "live", error: null },
  );
  const controllerRef = useRef(null);

  const loadLive = useCallback(async () => {
    if (controllerRef.current) controllerRef.current.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    setState({ status: "loading", stations: [], source: "live", error: null });
    const slowTimer = setTimeout(() => setState((s) => (s.status === "loading" ? { ...s, status: "slow" } : s)), SLOW_AFTER_MS);
    try {
      const { stations, source } = await fetchStations({ signal: controller.signal });
      if (!controller.signal.aborted) setState({ status: "ready", stations, source, error: null });
    } catch (error) {
      if (!controller.signal.aborted) setState({ status: "error", stations: [], source: "live", error });
    } finally {
      clearTimeout(slowTimer);
    }
  }, []);

  useEffect(() => {
    if (state.source === "live" && state.status === "loading") loadLive();
    return () => controllerRef.current && controllerRef.current.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const switchToDemo = useCallback(() => {
    if (controllerRef.current) controllerRef.current.abort();
    writeDemoFlag(true);
    setState({ status: "ready", stations: demoStations, source: "demo", localDemo: true, error: null });
  }, []);

  const exitDemo = useCallback(() => {
    writeDemoFlag(false);
    loadLive();
  }, [loadLive]);

  const value = useMemo(
    () => ({
      ...state,
      isLoading: state.status === "loading" || state.status === "slow",
      retry: loadLive,
      switchToDemo,
      exitDemo,
      // Only offer "load live data" when demo data came from the local fallback, not from a demo-mode server.
      canExitDemo: !FORCE_DEMO && Boolean(state.localDemo),
      getStation: (id) => state.stations.find((s) => s.id === id) || null,
    }),
    [state, loadLive, switchToDemo, exitDemo],
  );

  return <StationsContext.Provider value={value}>{children}</StationsContext.Provider>;
}

export function useStations() {
  const ctx = useContext(StationsContext);
  if (!ctx) throw new Error("useStations must be used inside <StationsProvider>");
  return ctx;
}
