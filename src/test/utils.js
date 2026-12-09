import React from "react";
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AppProviders, AppRoutes } from "../App";

export const STATIONS = [
  {
    id: "s1",
    name: "Alpha Fast Hub",
    address: "1 Main Road",
    city: "Pune",
    latitude: 18.52,
    longitude: 73.85,
    network: "NetA",
    connectors: [{ type: "CCS2", powerKw: 120, count: 2 }],
    pricing: "₹20/kWh",
    hours: "Open 24 hours",
    amenities: ["Café"],
    phone: "+91 90000 00000",
  },
  {
    id: "s2",
    name: "Beta Mall Charger",
    address: "Mall Road",
    city: "Pune",
    latitude: 18.53,
    longitude: 73.86,
    network: "NetB",
    connectors: [{ type: "Type 2", powerKw: 22, count: 4 }],
    pricing: null,
    hours: "10:00 – 22:00",
    amenities: [],
    phone: null,
  },
  {
    // A sparse record, as in the original scraped data: no connectors, pricing or hours.
    _id: "s3",
    Place_name: "Gamma Legacy Point",
    Address1: "Station Road, Chhatrapati Sambhajinagar",
    Location: "https://maps.google.com/?cid=123",
    coordinates: { latitude: 19.86, longitude: 75.32 },
  },
];

export function jsonResponse(body, status = 200) {
  return Promise.resolve({ ok: status >= 200 && status < 300, status, json: () => Promise.resolve(body) });
}

/** Mocks fetch with a handler: (url, init) => Promise<Response-like>. */
export function mockFetch(handler) {
  global.fetch = jest.fn(handler);
  return global.fetch;
}

export function mockStationsApi(stations = STATIONS, extra = () => null) {
  return mockFetch((url, init) => {
    const custom = extra(url, init);
    if (custom) return custom;
    if (url.endsWith("/api/stations")) return jsonResponse({ data: stations, meta: { mode: "live", total: stations.length } });
    return jsonResponse({ error: "Not found." }, 404);
  });
}

export function renderApp(path = "/") {
  return render(
    <AppProviders>
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>
    </AppProviders>,
  );
}
