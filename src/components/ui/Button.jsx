import React from "react";
import { Link } from "react-router-dom";

/**
 * One button for every action. Renders a <Link> for `to`, an <a> for `href`, otherwise a <button>.
 * variant: primary | dark | secondary | ghost      size: sm | md | lg
 */
const Button = React.forwardRef(function Button(
  {
    variant = "primary",
    size = "md",
    to,
    href,
    icon: Icon,
    iconRight: IconRight,
    block,
    loading,
    className = "",
    children,
    ...rest
  },
  ref,
) {
  const classes = ["cm-btn", `cm-btn--${variant}`, `cm-btn--${size}`, block && "cm-btn--block", className]
    .filter(Boolean)
    .join(" ");
  const content = (
    <>
      {loading ? (
        <span className="cm-spinner" aria-hidden="true" />
      ) : (
        Icon && <Icon size={size === "sm" ? 16 : 18} aria-hidden="true" />
      )}
      {children && <span>{children}</span>}
      {IconRight && <IconRight size={size === "sm" ? 16 : 18} aria-hidden="true" />}
    </>
  );
  if (to) {
    return (
      <Link ref={ref} to={to} className={classes} {...rest}>
        {content}
      </Link>
    );
  }
  if (href) {
    const external = /^https?:/.test(href);
    return (
      <a
        ref={ref}
        href={href}
        className={classes}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...rest}
      >
        {content}
      </a>
    );
  }
  return (
    <button
      ref={ref}
      type="button"
      className={classes}
      disabled={loading || rest.disabled}
      aria-busy={loading || undefined}
      {...rest}
    >
      {content}
    </button>
  );
});

export default Button;
