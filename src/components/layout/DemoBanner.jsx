import React from "react";
import { FlaskConical } from "lucide-react";
import { useStations } from "../../context/StationsContext";

/** Always visible while sample data is shown, so it can never be mistaken for real data. */
export default function DemoBanner() {
  const { source, canExitDemo, exitDemo } = useStations();
  if (source !== "demo") return null;
  return (
    <div className="cm-demo-banner" role="status">
      <div className="cm-container cm-demo-banner__inner">
        <FlaskConical size={16} aria-hidden="true" />
        <p>
          <strong>Demo mode.</strong>{" "}
          <span className="cm-demo-banner__long">
            You're browsing fictional sample stations — names, prices and contacts are not real.
          </span>
          <span className="cm-demo-banner__short">Sample stations — not real.</span>
        </p>
        {canExitDemo && (
          <button type="button" className="cm-demo-banner__btn" onClick={exitDemo}>
            Load live data
          </button>
        )}
      </div>
    </div>
  );
}
