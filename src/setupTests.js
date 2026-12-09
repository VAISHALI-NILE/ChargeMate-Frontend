import "@testing-library/jest-dom";

// Leaflet needs a real browser layout engine; tests use a lightweight stand-in.
jest.mock("./components/stations/LazyStationMap", () => {
  const React = require("react");
  return function MockStationMap({ stations, onSelect, label }) {
    return React.createElement(
      "div",
      { "data-testid": "station-map", "aria-label": label || "Map" },
      stations
        .filter((s) => s.hasLocation)
        .map((s) =>
          React.createElement(
            "button",
            { key: s.id, type: "button", onClick: () => onSelect && onSelect(s.id) },
            `Marker ${s.name}`,
          ),
        ),
    );
  };
});

beforeEach(() => {
  window.scrollTo = jest.fn();
  Element.prototype.scrollIntoView = jest.fn();
  window.localStorage.clear();
  window.sessionStorage.clear();
});

afterEach(() => {
  jest.restoreAllMocks();
  delete global.fetch;
});
