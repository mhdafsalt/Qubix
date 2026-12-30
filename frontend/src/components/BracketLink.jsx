"use client";

import React from "react";
import Link from "next/link";

export function BracketLink({
  href,
  children,
  variant = "underline",
  active = false,
  external = false,
  className = "",
  ariaLabel,
}) {
  const classes = [
    "bracket-link",
    "type-mono-bold",
    variant === "brackets" ? "bracket-link--brackets" : "",
    active ? "bracket-link--active" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const inner = (
    <>
      <span>{children}</span>
      {variant === "brackets" && (
        <>
          <span aria-hidden="true" className="bracket-link-left">
            [
          </span>
          <span aria-hidden="true" className="bracket-link-right">
            ]
          </span>
          <span aria-hidden="true" className="bracket-link-corner" />
        </>
      )}
      <span aria-hidden="true" className="bracket-link-underline" />
    </>
  );

  if (external || href.startsWith("mailto:")) {
    return (
      <a
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        className={classes}
        aria-label={ariaLabel}
      >
        {inner}
      </a>
    );
  }

  return (
    <Link href={href} className={classes} aria-label={ariaLabel}>
      {inner}
    </Link>
  );
}
