import React from "react";

/** ChargeMate mark: a plug-socket face inside a rounded square, with a charge "spark". */
export function LogoMark({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="9" fill="#1D2922" />
      <path d="M17.6 6.5 10 17.2h5.2L14 25.5l8-11h-5.4l1-8Z" fill="#B6E847" />
    </svg>
  );
}

export default function Logo({ inverted = false }) {
  return (
    <span className={`cm-logo ${inverted ? "cm-logo--inverted" : ""}`}>
      <LogoMark />
      <span className="cm-logo__word">
        Charge<span>Mate</span>
      </span>
    </span>
  );
}
