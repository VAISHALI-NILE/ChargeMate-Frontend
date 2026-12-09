import React, { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";
import DemoBanner from "./DemoBanner";

/** Scrolls to the top on page change, or to the #hash target when present. */
function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView();
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

export default function Layout({ fullBleed = false }) {
  return (
    <div className={`cm-app ${fullBleed ? "cm-app--full" : ""}`}>
      <a href="#main" className="cm-skip-link">
        Skip to content
      </a>
      <ScrollManager />
      <SiteHeader />
      <DemoBanner />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      {!fullBleed && <SiteFooter />}
    </div>
  );
}
