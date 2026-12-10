import { normalizeStation } from "./normalizeStation";

test("maps legacy scraped records without inventing values", () => {
  const s = normalizeStation({
    _id: "abc",
    Place_name: "Old Station",
    Address1: "Somewhere",
    Location: "https://maps.google.com/?cid=1",
    Phone: "123",
    coordinates: { latitude: "19.8", longitude: "75.3" },
  });
  expect(s).toMatchObject({
    id: "abc",
    name: "Old Station",
    address: "Somewhere",
    mapsUrl: "https://maps.google.com/?cid=1",
    phone: "123",
    latitude: 19.8,
    longitude: 75.3,
    hasLocation: true,
    connectors: [],
    maxPowerKw: null,
    pricing: null,
    hours: null,
    rating: null,
    demo: false,
  });
});

test("maps the Mongoose schema shape", () => {
  const s = normalizeStation({
    _id: "x",
    name: "N",
    location: "Addr",
    emails: ["a@b.co"],
    totalScore: 4.5,
    reviewsCount: 10,
    category: "Net",
  });
  expect(s).toMatchObject({
    name: "N",
    address: "Addr",
    email: "a@b.co",
    rating: { score: 4.5, count: 10 },
    network: "Net",
    hasLocation: false,
  });
});

test("is idempotent for already-normalized stations", () => {
  const once = normalizeStation(
    { id: "d1", name: "Demo", latitude: 1, longitude: 2, connectors: [{ type: "CCS2", powerKw: 60, count: 2 }] },
    { demo: true },
  );
  expect(normalizeStation(once)).toEqual(once);
  expect(once.maxPowerKw).toBe(60);
});

test("treats a zero rating as no rating", () => {
  expect(normalizeStation({ name: "x", totalScore: 0 }).rating).toBeNull();
});

test("keeps source attribution and access, and drops unsafe source links", () => {
  const s = normalizeStation({
    id: "x",
    name: "X",
    access: "Public - Membership Required",
    source: {
      provider: "Open Charge Map Contributors",
      license: "CC BY 4.0",
      url: "https://openchargemap.org/site/poi/details/1",
      verifiedAt: "2026-04-08T15:12:00.000Z",
    },
  });
  expect(s.access).toBe("Public - Membership Required");
  expect(s.source).toMatchObject({ provider: "Open Charge Map Contributors", isOpenChargeMap: true });
  expect(normalizeStation({ source: { provider: "P", url: "http://insecure.example" } }).source.url).toBe(null);
  expect(normalizeStation({ name: "Y" }).source).toBe(null);
});
