import React from "react";
import { speedLevel, speedLabel } from "../../lib/charging";

/** Three-bar charging-speed indicator — ChargeMate's signature visual. */
export default function PowerMeter({ kw, showLabel = true }) {
  const level = speedLevel(kw);
  const label = speedLabel(kw);
  return (
    <span className={`cm-meter cm-meter--${level}`} title={label}>
      <span className="cm-meter__bars" aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
      {showLabel ? <span className="cm-meter__label">{label}</span> : <span className="cm-visually-hidden">{label}</span>}
    </span>
  );
}
