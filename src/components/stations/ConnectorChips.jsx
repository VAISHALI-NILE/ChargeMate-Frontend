import React from "react";
import { currentFor, formatKw, summarizeConnectors } from "../../lib/charging";

export default function ConnectorChips({ connectors, highlight = [], limit = 4 }) {
  if (!connectors.length) return <span className="cm-not-provided">Connector details not provided</span>;
  const items = summarizeConnectors(connectors);
  const shown = items.slice(0, limit);
  return (
    <ul className="cm-chips" aria-label="Connectors">
      {shown.map((c) => {
        const match = highlight.includes(c.type);
        return (
          <li key={c.type} className={`cm-chip ${match ? "cm-chip--match" : ""}`}>
            <span className="cm-chip__current">{currentFor(c.type) || "—"}</span>
            <span className="cm-chip__type">{c.type}</span>
            {c.powerKw !== null && <span className="cm-chip__kw cm-num">{formatKw(c.powerKw)}</span>}
            {match && <span className="cm-visually-hidden"> (fits your vehicle)</span>}
          </li>
        );
      })}
      {items.length > limit && <li className="cm-chip cm-chip--more">+{items.length - limit}</li>}
    </ul>
  );
}
