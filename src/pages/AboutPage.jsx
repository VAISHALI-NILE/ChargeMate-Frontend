import React from "react";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import Button from "../components/ui/Button";
import vaishali from "../assets/team/vaishali-nile.jpg";
import manisha from "../assets/team/manisha-pendharkar.jpg";
import "./pages.css";

const TEAM = [
  { name: "Vaishali Nile", role: "Founder", photo: vaishali },
  { name: "Manisha Pendharkar", role: "Co-founder", photo: manisha },
];

export default function AboutPage() {
  useDocumentTitle("About");
  return (
    <>
      <div className="cm-container cm-page-head">
        <span className="cm-eyebrow">About ChargeMate</span>
        <h1>Making EV charging easy to find.</h1>
        <p>
          ChargeMate connects electric-vehicle drivers with charging stations, so you can travel with confidence. Our mission is
          to make charging accessible and convenient for everyone — and to help more people choose electric.
        </p>
      </div>

      <div className="cm-container cm-about-grid">
        <section className="cm-about-card">
          <h2>Our mission</h2>
          <p>
            We're building a clear, trustworthy directory of EV charging stations. By making charging infrastructure easy to
            discover, we support sustainable transport and help reduce carbon emissions.
          </p>
        </section>
        <section className="cm-about-card">
          <h2>How we handle data</h2>
          <p>
            Most stations come from{" "}
            <a href="https://openchargemap.org" target="_blank" rel="noopener noreferrer">
              Open Charge Map
            </a>
            , a free, community-maintained registry, used under CC BY 4.0. Others are submitted by hosts and checked before they
            appear. We refresh the open data daily and leave out stations reported as not working. When something isn't listed
            — like pricing or opening hours — we say so rather than guess. ChargeMate doesn't show live charger availability.
          </p>
        </section>
      </div>

      <section className="cm-container cm-section" aria-labelledby="team-h">
        <h2 id="team-h" className="cm-about-team-h">
          Meet the team
        </h2>
        <ul className="cm-team">
          {TEAM.map((m) => (
            <li key={m.name} className="cm-team__member">
              <img src={m.photo} alt={`Portrait of ${m.name}`} loading="lazy" width="96" height="96" />
              <div>
                <h3>{m.name}</h3>
                <p>{m.role}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <div className="cm-container cm-page-cta">
        <Button to="/stations" size="lg">
          Find a station
        </Button>
        <Button to="/business" size="lg" variant="secondary">
          Host a station
        </Button>
      </div>
    </>
  );
}
