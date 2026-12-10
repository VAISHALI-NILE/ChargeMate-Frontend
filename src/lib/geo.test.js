import { fullAddress } from "./geo";

test("adds the city only when the address does not already include it", () => {
  expect(fullAddress({ address: "MG Road, Baner, Pune, Maharashtra, 411045", city: "Pune" })).toBe(
    "MG Road, Baner, Pune, Maharashtra, 411045",
  );
  expect(fullAddress({ address: "MG Road", city: "Pune" })).toBe("MG Road, Pune");
  // "Pune" inside another word is not a match.
  expect(fullAddress({ address: "Punekar Lane", city: "Pune" })).toBe("Punekar Lane, Pune");
  expect(fullAddress({ address: null, city: "Pune" })).toBe("Pune");
  expect(fullAddress({ address: null, city: null })).toBe(null);
});
