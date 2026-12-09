import React from "react";

/** tone: neutral | accent | dark | demo | outline */
export default function Badge({ tone = "neutral", icon: Icon, children, className = "", ...rest }) {
  return (
    <span className={`cm-badge cm-badge--${tone} ${className}`} {...rest}>
      {Icon && <Icon size={13} aria-hidden="true" />}
      {children}
    </span>
  );
}
