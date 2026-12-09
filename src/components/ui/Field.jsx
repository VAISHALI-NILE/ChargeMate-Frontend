import React, { useId } from "react";

/** Labelled form control with hint and error text wired up for assistive tech. */
export default function Field({ label, hint, error, optional, children, className = "" }) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  const control = React.cloneElement(children, {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
    className: `cm-input ${children.props.className || ""}`.trim(),
  });
  return (
    <div className={`cm-field ${error ? "cm-field--error" : ""} ${className}`}>
      <label htmlFor={id} className="cm-field__label">
        {label}
        {optional && <span className="cm-field__optional"> (optional)</span>}
      </label>
      {control}
      {hint && (
        <p id={hintId} className="cm-field__hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="cm-field__error">
          {error}
        </p>
      )}
    </div>
  );
}
