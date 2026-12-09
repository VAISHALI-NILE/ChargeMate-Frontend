import React from "react";
import { AlertTriangle, Info, CheckCircle2 } from "lucide-react";

const ICONS = { error: AlertTriangle, warning: AlertTriangle, info: Info, success: CheckCircle2 };

/** Inline message. role=alert for errors so screen readers announce them. */
export function Alert({ tone = "info", title, children, actions, className = "" }) {
  const Icon = ICONS[tone];
  return (
    <div className={`cm-alert cm-alert--${tone} ${className}`} role={tone === "error" ? "alert" : "status"}>
      <Icon size={20} aria-hidden="true" className="cm-alert__icon" />
      <div className="cm-alert__body">
        {title && <p className="cm-alert__title">{title}</p>}
        {children && <div className="cm-alert__text">{children}</div>}
        {actions && <div className="cm-alert__actions">{actions}</div>}
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, children, actions }) {
  return (
    <div className="cm-empty">
      {Icon && (
        <span className="cm-empty__icon" aria-hidden="true">
          <Icon size={22} />
        </span>
      )}
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      {actions && <div className="cm-empty__actions">{actions}</div>}
    </div>
  );
}

export function Skeleton({ width = "100%", height = 14, radius = 6, className = "" }) {
  return <span className={`cm-skeleton ${className}`} style={{ width, height, borderRadius: radius }} aria-hidden="true" />;
}

/** Placeholder shown for station fields the operator hasn't provided. */
export function NotProvided({ children = "Not provided" }) {
  return <span className="cm-not-provided">{children}</span>;
}
