import React from "react";
import { Link } from "react-router-dom";
import { Github } from "lucide-react";
import Logo from "../ui/Logo";
import { SOURCE_CODE_URL } from "../../config";

export default function SiteFooter() {
  return (
    <footer className="cm-footer">
      <div className="cm-container cm-footer__inner">
        <div className="cm-footer__brand">
          <Logo inverted />
          <p>Find EV charging stations, check connector compatibility and get directions — simply.</p>
        </div>
        <nav aria-label="Footer" className="cm-footer__cols">
          <div>
            <h2>Drivers</h2>
            <ul>
              <li>
                <Link to="/stations">Find stations</Link>
              </li>
              <li>
                <Link to="/how-to-charge">How to charge</Link>
              </li>
              <li>
                <Link to="/how-to-charge#connectors">Connector guide</Link>
              </li>
              <li>
                <Link to="/saved">Saved stations</Link>
              </li>
            </ul>
          </div>
          <div>
            <h2>Hosts</h2>
            <ul>
              <li>
                <Link to="/business">Host a station</Link>
              </li>
              <li>
                <Link to="/business#host-form">List your charger</Link>
              </li>
            </ul>
          </div>
          <div>
            <h2>ChargeMate</h2>
            <ul>
              <li>
                <Link to="/about">About us</Link>
              </li>
              <li>
                <Link to="/how-to-charge#faq">FAQ</Link>
              </li>
              <li>
                <a href={SOURCE_CODE_URL} target="_blank" rel="noopener noreferrer" className="cm-footer__ext">
                  <Github size={15} aria-hidden="true" /> Source code
                </a>
              </li>
            </ul>
          </div>
        </nav>
      </div>
      <div className="cm-container cm-footer__legal">
        <p>© {new Date().getFullYear()} ChargeMate. Station details come from hosts and open data — confirm before you travel.</p>
        <p>
          Includes station data from{" "}
          <a href="https://openchargemap.org" target="_blank" rel="noopener noreferrer">
            Open Charge Map
          </a>{" "}
          contributors, licensed under{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">
            CC BY 4.0
          </a>
          .
        </p>
      </div>
    </footer>
  );
}
