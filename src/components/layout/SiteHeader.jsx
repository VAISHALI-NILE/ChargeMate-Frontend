import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Bookmark, Menu, X } from "lucide-react";
import Logo from "../ui/Logo";
import { usePreferences } from "../../context/PreferencesContext";

export const NAV_LINKS = [
  { to: "/stations", label: "Find stations" },
  { to: "/how-to-charge", label: "How to charge" },
  { to: "/business", label: "Host a station" },
  { to: "/about", label: "About" },
];

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { saved } = usePreferences();
  const location = useLocation();
  const toggleRef = useRef(null);

  useEffect(() => setOpen(false), [location.pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current && toggleRef.current.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={`cm-header ${open ? "is-open" : ""}`}>
      <div className="cm-container cm-header__inner">
        <Link to="/" className="cm-header__brand" aria-label="ChargeMate home">
          <Logo />
        </Link>

        <nav className="cm-header__nav" aria-label="Main">
          <ul id="cm-main-menu">
            {NAV_LINKS.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} className="cm-header__link">
                  {l.label}
                </NavLink>
              </li>
            ))}
            <li className="cm-header__mobile-only">
              <NavLink to="/saved" className="cm-header__link">
                Saved stations {saved.length > 0 && <span className="cm-header__count cm-num">{saved.length}</span>}
              </NavLink>
            </li>
          </ul>
        </nav>

        <div className="cm-header__actions">
          <NavLink to="/saved" className="cm-header__saved" aria-label={`Saved stations (${saved.length})`}>
            <Bookmark size={18} aria-hidden="true" />
            <span className="cm-header__saved-label">Saved</span>
            {saved.length > 0 && <span className="cm-header__count cm-num">{saved.length}</span>}
          </NavLink>
          <button
            ref={toggleRef}
            type="button"
            className="cm-header__toggle"
            aria-expanded={open}
            aria-controls="cm-main-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  );
}
