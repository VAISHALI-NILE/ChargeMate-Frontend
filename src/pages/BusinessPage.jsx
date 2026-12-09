import React from "react";
import { Clock4, MapPinned, Car, Accessibility, ParkingSquare, Zap } from "lucide-react";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import Button from "../components/ui/Button";
import HostStationForm from "./HostStationForm";
import "./pages.css";

const REQUIREMENTS = [
  [Clock4, "24/7 access", "Drivers can reach the chargers at any time."],
  [MapPinned, "Strong EV demand", "Located in a dense, growing EV market."],
  [Zap, "Electrical capacity", "Space for transformers and charging equipment."],
  [ParkingSquare, "Dedicated bays", "At least three parking stalls for EV charging."],
  [Accessibility, "Accessible", "Accessible bays and kerb-free routes where possible."],
  [Car, "High footfall", "Convenient, high-traffic areas with public access."],
];

const STEPS = [
  ["Submit your station", "Fill in the form below with your location, connectors and contact details."],
  ["We review it", "Our team checks the details and may contact you to confirm anything unclear."],
  ["Drivers find you", "Once approved, your station appears in ChargeMate search, maps and directions."],
];

export default function BusinessPage() {
  useDocumentTitle("Host a station");
  return (
    <>
      <section className="cm-biz-hero">
        <div className="cm-container cm-biz-hero__inner">
          <span className="cm-eyebrow cm-eyebrow--dark">For businesses & hosts</span>
          <h1>Host EV charging for your customers.</h1>
          <p>
            Attract new visitors and build loyalty. List your charging station on ChargeMate so nearby EV drivers can find it.
          </p>
          <div className="cm-biz-hero__actions">
            <Button href="#host-form" size="lg">
              List your station
            </Button>
            <Button href="#requirements" size="lg" variant="ghost" className="cm-host-cta__ghost">
              What makes a great site?
            </Button>
          </div>
        </div>
      </section>

      <section id="requirements" className="cm-section" aria-labelledby="req-h">
        <div className="cm-container">
          <div className="cm-section-head">
            <div>
              <span className="cm-eyebrow">Site checklist</span>
              <h2 id="req-h">What makes a great charging site</h2>
              <p>You don't need all of these to list a station, but they help drivers choose you.</p>
            </div>
          </div>
          <ul className="cm-req-grid">
            {REQUIREMENTS.map(([Icon, title, text]) => (
              <li key={title}>
                <Icon size={22} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="cm-section cm-section--tint" aria-labelledby="list-h">
        <div className="cm-container cm-biz-form">
          <div className="cm-biz-form__intro">
            <span className="cm-eyebrow">List your station</span>
            <h2 id="list-h">How listing works</h2>
            <ol className="cm-biz-steps">
              {STEPS.map(([title, text], i) => (
                <li key={title}>
                  <span className="cm-num">{i + 1}</span>
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="cm-biz-form__small">
              Please make sure every detail is accurate — drivers rely on it to plan their trips.
            </p>
          </div>
          <div id="host-form" className="cm-biz-form__card">
            <HostStationForm />
          </div>
        </div>
      </section>
    </>
  );
}
