import React, { Suspense } from "react";

const StationMap = React.lazy(() => import("./StationMap"));

/** Code-splits Leaflet so pages without a map stay light. */
export default function LazyStationMap(props) {
  return (
    <Suspense fallback={<div className="cm-map cm-map--loading" aria-label="Loading map" role="img" />}>
      <StationMap {...props} />
    </Suspense>
  );
}
