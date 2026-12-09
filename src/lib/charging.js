/** Reference information about connectors and charging speeds (general, not station-specific). */
export const CONNECTORS = {
  CCS2: {
    label: "CCS2",
    current: "DC",
    summary: "The DC fast-charging standard on most new EVs sold in India and Europe.",
    detail: "A Type 2 inlet with two extra DC pins below it. Cars with a CCS2 inlet can also use Type 2 AC chargers.",
  },
  "Type 2": {
    label: "Type 2",
    current: "AC",
    summary: "The common AC plug for home, workplace and destination charging.",
    detail: "Seven-pin connector (IEC 62196-2). Typically 3.3–22 kW, depending on the charger and your car's onboard charger.",
  },
  CHAdeMO: {
    label: "CHAdeMO",
    current: "DC",
    summary: "An older DC fast-charging standard found on some imported EVs.",
    detail: "Large round connector. Check your car's manual — most newer models have moved to CCS2.",
  },
  "Bharat AC-001": {
    label: "Bharat AC-001",
    current: "AC",
    summary: "India's low-power public AC standard, mainly for early EVs and fleets.",
    detail: "Industrial-style sockets delivering about 3.3 kW each. Usually needs the car's own charging cable.",
  },
  "Bharat DC-001": {
    label: "Bharat DC-001",
    current: "DC",
    summary: "India's low-power DC standard (up to about 15 kW) for early EVs and fleets.",
    detail: "Uses a GB/T-style connector. Supported by a limited number of older vehicles.",
  },
  "GB/T": {
    label: "GB/T",
    current: "DC",
    summary: "The Chinese national standard, seen on some imported vehicles.",
    detail: "Separate AC and DC variants exist. Confirm compatibility with your vehicle before visiting.",
  },
};

export const CONNECTOR_TYPES = Object.keys(CONNECTORS);

export const currentFor = (type) => (CONNECTORS[type] ? CONNECTORS[type].current : null);

export const SPEEDS = [
  { id: "standard", label: "Standard", range: "Up to 22 kW", hint: "AC · a few hours", test: (kw) => kw !== null && kw <= 22 },
  { id: "fast", label: "Fast", range: "23–99 kW", hint: "DC · about an hour", test: (kw) => kw !== null && kw > 22 && kw < 100 },
  { id: "ultra", label: "Ultra-fast", range: "100 kW+", hint: "DC · under 40 minutes", test: (kw) => kw !== null && kw >= 100 },
];

/** Returns 0–3: how many power bars to fill for a given max power. */
export function speedLevel(kw) {
  if (kw === null || kw === undefined) return 0;
  if (kw >= 100) return 3;
  if (kw > 22) return 2;
  return 1;
}

export function speedLabel(kw) {
  const s = SPEEDS.find((sp) => sp.test(kw ?? null));
  return s ? s.label : "Speed not listed";
}

export const formatKw = (kw) => (kw === null || kw === undefined ? "— kW" : `${Number.isInteger(kw) ? kw : kw.toFixed(1)} kW`);

/** Groups connectors by type, keeping the highest power, for compact display. */
export function summarizeConnectors(connectors) {
  const map = new Map();
  connectors.forEach((c) => {
    const prev = map.get(c.type);
    map.set(c.type, {
      type: c.type,
      powerKw: prev && prev.powerKw > (c.powerKw ?? 0) ? prev.powerKw : c.powerKw,
      count: (prev ? prev.count || 0 : 0) + (c.count || 0) || null,
    });
  });
  return [...map.values()];
}

export const is24h = (hours) => Boolean(hours && /24\s*(hours|hrs|h|\/7)/i.test(hours));
