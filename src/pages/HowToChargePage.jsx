import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { CONNECTORS, CONNECTOR_TYPES, SPEEDS } from "../lib/charging";
import PowerMeter from "../components/stations/PowerMeter";
import Button from "../components/ui/Button";
import "./pages.css";

// The original ten steps, grouped into phases.
const PHASES = [
  {
    title: "Before you plug in",
    steps: [
      ["Park and switch off", "Park in the charging bay, switch off your vehicle and engage the parking brake."],
      ["Open the charging port", "Open your vehicle's charging flap and check the inlet type matches the charger."],
      ["Activate the station", "Wake the charger with its screen, the operator's app, an RFID card or by scanning its QR code."],
    ],
  },
  {
    title: "Connect and charge",
    steps: [
      ["Pick the correct cable", "Choose the connector that matches your car (for example CCS2 for DC fast charging)."],
      ["Remove the connector", "Lift the connector out of its holster on the charger."],
      ["Plug in until it clicks", "Push the connector firmly into your car's inlet until it locks."],
      [
        "Authenticate and start",
        "Confirm the session on the charger, app or card. Charging begins once the car and charger agree.",
      ],
    ],
  },
  {
    title: "Finish up",
    steps: [
      ["Monitor your session", "Track progress on the charger screen, your car or the operator's app."],
      ["End the charge", "Stop the session from the charger, app or your car, then unlock the connector."],
      ["Return the cable and move on", "Put the connector back in its holster and free the bay for the next driver."],
    ],
  },
];

const FAQ = [
  [
    "How do I know if a station works with my car?",
    "Check your car's charging inlet (or its manual) and compare it with the station's connectors. Save your connector on the Saved stations page and ChargeMate will highlight compatible chargers for you.",
  ],
  [
    "Does ChargeMate show if a charger is free right now?",
    "Not yet. ChargeMate shows station details provided by operators and hosts; it doesn't have live availability. Check the operator's app or call the station before a long detour.",
  ],
  [
    "Can I pay or book through ChargeMate?",
    "No. Payment and session start are handled by each charging operator — usually through their app, an RFID card or a QR code on the charger.",
  ],
  [
    "Why is pricing missing for some stations?",
    "We only show prices the operator has provided. When pricing isn't listed, check the charger screen or the operator's app before you start.",
  ],
  [
    "How long does charging take?",
    "It depends on the charger's power, your car's maximum charging rate and battery level. DC fast chargers typically add most of your range in under an hour; AC chargers take several hours.",
  ],
  [
    "I run a charging station. How do I list it?",
    "Use the form on our Host a station page. Every submission is reviewed before it appears in search.",
  ],
];

export default function HowToChargePage() {
  useDocumentTitle("How to charge");
  return (
    <>
      <div className="cm-container cm-page-head">
        <span className="cm-eyebrow">Guide</span>
        <h1>How to charge at a public station</h1>
        <p>New to public charging? Here's everything from choosing the right connector to ending your session.</p>
      </div>

      <section className="cm-container cm-phases" aria-label="Charging steps">
        {PHASES.map((phase, pi) => (
          <div key={phase.title} className="cm-phase">
            <h2>
              <span className="cm-num">{pi + 1}</span> {phase.title}
            </h2>
            <ol>
              {phase.steps.map(([title, text]) => (
                <li key={title}>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </section>

      <section id="connectors" className="cm-section" aria-labelledby="connectors-h">
        <div className="cm-container">
          <div className="cm-section-head">
            <div>
              <span className="cm-eyebrow">Connector guide</span>
              <h2 id="connectors-h">Which connector does my car use?</h2>
              <p>
                Most new EVs in India use CCS2 for DC fast charging and Type 2 for AC. Always confirm with your vehicle's manual.
              </p>
            </div>
          </div>
          <div className="cm-connector-table">
            {CONNECTOR_TYPES.map((type) => (
              <article key={type} className="cm-connector">
                <div className="cm-connector__head">
                  <h3>{type}</h3>
                  <span className={`cm-plug__current cm-plug__current--${CONNECTORS[type].current.toLowerCase()}`}>
                    {CONNECTORS[type].current}
                  </span>
                </div>
                <p>{CONNECTORS[type].summary}</p>
                <p className="cm-connector__detail">{CONNECTORS[type].detail}</p>
                <Link to={`/stations?connector=${encodeURIComponent(type)}`} className="cm-connector__link">
                  Find {type} stations <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="speeds" className="cm-section cm-section--tint" aria-labelledby="speeds-h">
        <div className="cm-container">
          <div className="cm-section-head">
            <div>
              <span className="cm-eyebrow">Charging speed</span>
              <h2 id="speeds-h">What the power bars mean</h2>
              <p>Every station shows its fastest charger. Your car may charge slower than the station's maximum.</p>
            </div>
          </div>
          <ul className="cm-speed-grid">
            {SPEEDS.map((sp, i) => (
              <li key={sp.id} className="cm-speed">
                <PowerMeter kw={[11, 60, 150][i]} />
                <p className="cm-speed__range cm-num">{sp.range}</p>
                <p>{sp.hint}</p>
                <Link to={`/stations?speed=${sp.id}`}>Show {sp.label.toLowerCase()} stations</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="faq" className="cm-section" aria-labelledby="faq-h">
        <div className="cm-container cm-faq">
          <div>
            <span className="cm-eyebrow">FAQ</span>
            <h2 id="faq-h">Common questions</h2>
          </div>
          <div className="cm-faq__list">
            {FAQ.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <div className="cm-container cm-page-cta">
        <Button to="/stations" size="lg" iconRight={ArrowRight}>
          Find a station
        </Button>
      </div>
    </>
  );
}
