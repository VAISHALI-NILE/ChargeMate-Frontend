import { act, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderApp, mockStationsApi, mockFetch, jsonResponse, STATIONS } from "./test/utils";

/** Lets the mocked station request resolve before the test ends. */
const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 0)));

const resultCount = async () => Number((await screen.findByTestId("result-count")).textContent);

describe("navigation", () => {
  test("home explains the product and links to every main page", async () => {
    mockStationsApi();
    renderApp("/");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/find a charger that fits your ev/i);
    const nav = screen.getByRole("navigation", { name: "Main" });
    for (const name of ["Find stations", "How to charge", "Host a station", "About"]) {
      expect(within(nav).getByRole("link", { name })).toBeInTheDocument();
    }
    expect(await screen.findByText("Stations listed")).toBeInTheDocument();
  });

  test("home search goes to results for the query", async () => {
    mockStationsApi();
    renderApp("/");
    userEvent.type(screen.getByRole("combobox"), "mall{enter}");
    expect(await resultCount()).toBe(1);
    expect(screen.getByRole("heading", { name: "Beta Mall Charger" })).toBeInTheDocument();
  });

  test("original URLs redirect to their new pages", async () => {
    mockStationsApi();
    renderApp("/Customer-Profile");
    expect(await screen.findByRole("heading", { name: /saved stations & vehicle/i })).toBeInTheDocument();
    await settle();
  });

  test("unknown pages show a helpful 404", async () => {
    mockStationsApi();
    renderApp("/does-not-exist");
    await settle();
    expect(screen.getByText("This page doesn't exist")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Find stations" }).length).toBeGreaterThan(0);
  });

  test("footer has no placeholder links", async () => {
    mockStationsApi();
    renderApp("/");
    await settle();
    const footer = screen.getByRole("navigation", { name: "Footer" });
    within(footer)
      .getAllByRole("link")
      .forEach((a) => expect(a.getAttribute("href")).not.toMatch(/^#?$/));
  });
});

describe("find stations", () => {
  test("loads stations, then filters by connector and shows an empty state", async () => {
    mockStationsApi();
    renderApp("/stations");
    expect(screen.getByText("Loading stations…")).toBeInTheDocument();
    expect(await resultCount()).toBe(3);

    // Filters start collapsed on narrow screens (jsdom has no matchMedia).
    userEvent.click(screen.getByRole("button", { name: "Filters" }));
    userEvent.click(screen.getByRole("button", { name: "Type 2" }));
    expect(await resultCount()).toBe(1);

    userEvent.click(screen.getByRole("button", { name: /ultra-fast/i }));
    expect(await screen.findByText("No stations match")).toBeInTheDocument();
    userEvent.click(screen.getAllByRole("button", { name: "Clear filters" })[0]);
    expect(await resultCount()).toBe(3);
  });

  test("never shows invented values for missing station data", async () => {
    mockStationsApi();
    renderApp("/stations?q=gamma");
    const card = await screen.findByRole("article", { name: "Gamma Legacy Point" });
    expect(within(card).getByText("Connector details not provided")).toBeInTheDocument();
    expect(within(card).getByText("Pricing not listed")).toBeInTheDocument();
    expect(within(card).getByText("Hours not listed")).toBeInTheDocument();
  });

  test("falls back to the legacy endpoint on older backends", async () => {
    mockFetch((url) =>
      url.endsWith("/Backend/test/stations") ? jsonResponse([STATIONS[2]]) : jsonResponse({ error: "Not found" }, 404),
    );
    renderApp("/stations");
    expect(await screen.findByRole("heading", { name: "Gamma Legacy Point" })).toBeInTheDocument();
    expect(screen.queryByText(/demo mode/i)).not.toBeInTheDocument();
  });

  test("shows an error with retry, and a clearly labelled demo fallback", async () => {
    const fetch = mockFetch(() => Promise.reject(new TypeError("Failed to fetch")));
    renderApp("/stations");
    expect(await screen.findByText("Station data couldn't be loaded")).toBeInTheDocument();

    userEvent.click(screen.getByRole("button", { name: "Try again" }));
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
    expect(await screen.findByText("Station data couldn't be loaded")).toBeInTheDocument();

    userEvent.click(screen.getByRole("button", { name: "Browse demo stations" }));
    expect(await screen.findByText(/demo mode\./i)).toBeInTheDocument();
    expect((await screen.findAllByText("Sample data")).length).toBeGreaterThan(0);
  });

  test("selecting a map marker highlights its card", async () => {
    mockStationsApi();
    renderApp("/stations");
    userEvent.click(await screen.findByRole("button", { name: "Marker Beta Mall Charger" }));
    expect(screen.getByRole("article", { name: "Beta Mall Charger" })).toHaveClass("is-selected");
  });

  test("saving a station updates the header and the saved page", async () => {
    mockStationsApi();
    renderApp("/stations");
    userEvent.click(await screen.findByRole("button", { name: "Save Alpha Fast Hub" }));
    expect(screen.getByRole("link", { name: "Saved stations (1)" })).toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem("chargemate.savedStations"))).toEqual(["s1"]);

    userEvent.click(screen.getByRole("link", { name: "Saved stations (1)" }));
    expect(await screen.findByRole("heading", { name: "Alpha Fast Hub" })).toBeInTheDocument();
  });
});

describe("station details", () => {
  test("shows full information and vehicle compatibility", async () => {
    mockStationsApi();
    window.localStorage.setItem("chargemate.vehicleConnectors", JSON.stringify(["CCS2"]));
    renderApp("/stations/s1");
    expect(await screen.findByRole("heading", { level: 1, name: "Alpha Fast Hub" })).toBeInTheDocument();
    expect(screen.getByText("Fits your vehicle")).toBeInTheDocument();
    expect(screen.getByText("₹20/kWh")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /get directions/i })).toHaveAttribute(
      "href",
      "https://www.google.com/maps/dir/?api=1&destination=18.52,73.85",
    );
    expect(screen.getByRole("link", { name: /call/i })).toHaveAttribute("href", "tel:+919000000000");
  });

  test("marks missing operator data as not provided", async () => {
    mockStationsApi();
    renderApp("/stations/s3");
    expect(await screen.findByRole("heading", { level: 1, name: "Gamma Legacy Point" })).toBeInTheDocument();
    expect(screen.getAllByText("Not listed")).toHaveLength(2);
    expect(screen.getByText(/connector details aren't listed/i)).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /where this information comes from/i })).not.toBeInTheDocument();
  });

  test("credits Open Charge Map and links back to the record", async () => {
    const withSource = STATIONS.map((st) =>
      st.id === "s2"
        ? {
            ...st,
            access: "Public - Membership Required",
            source: {
              provider: "Open Charge Map Contributors",
              license: "Licensed under CC BY 4.0",
              url: "https://openchargemap.org/site/poi/details/7",
              verifiedAt: "2026-04-08T15:12:00.000Z",
            },
          }
        : st,
    );
    mockStationsApi(withSource);
    renderApp("/stations/s2");
    expect(await screen.findByRole("heading", { name: /where this information comes from/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /view or correct this station on open charge map/i })).toHaveAttribute(
      "href",
      "https://openchargemap.org/site/poi/details/7",
    );
    expect(screen.getByText("Public - Membership Required")).toBeInTheDocument();
    expect(screen.getByText(/this is not a live status/i)).toBeInTheDocument();
  });

  test("handles unknown stations", async () => {
    mockStationsApi();
    renderApp("/stations/nope");
    expect(await screen.findByText("Station not found")).toBeInTheDocument();
  });
});
