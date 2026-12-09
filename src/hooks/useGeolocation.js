import { useCallback, useState } from "react";

const MESSAGES = {
  1: "Location permission was denied. You can still search by area or city.",
  2: "Your location isn't available right now. Try searching by area instead.",
  3: "Finding your location took too long. Please try again.",
};

/** Requests the browser location on demand (never automatically). */
export function useGeolocation() {
  const [state, setState] = useState({ status: "idle", coords: null, error: null });

  const request = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setState({ status: "error", coords: null, error: "This browser doesn't support location access." });
      return;
    }
    setState((s) => ({ ...s, status: "locating", error: null }));
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        setState({
          status: "ready",
          coords: { latitude: pos.coords.latitude, longitude: pos.coords.longitude },
          error: null,
        }),
      (err) => setState({ status: "error", coords: null, error: MESSAGES[err.code] || MESSAGES[2] }),
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 },
    );
  }, []);

  const clear = useCallback(() => setState({ status: "idle", coords: null, error: null }), []);

  return { ...state, request, clear };
}
