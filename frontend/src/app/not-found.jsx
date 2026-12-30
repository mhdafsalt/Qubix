import React from "react";
import { BracketLink } from "@/components/BracketLink";
import { SITE } from "@/data/qubix";

export const metadata = {
  title: `Page Not Found — ${SITE.brand}`,
};

export default function NotFound() {
  return (
    <section
      className="container-inner subpage-top"
      style={{
        minHeight: "60vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: "20px",
      }}
    >
      <p className="type-mono-bold" style={{ color: "var(--muted)" }}>
        [ 404 — NOT FOUND ]
      </p>
      <h1 className="type-display">PAGE NOT FOUND</h1>
      <p className="type-body type-body-muted" style={{ maxWidth: "460px" }}>
        The page you are looking for does not exist or has been moved.
      </p>
      <div style={{ paddingTop: "8px" }}>
        <BracketLink href="/" variant="underline">
          [ BACK TO HOME → ]
        </BracketLink>
      </div>
    </section>
  );
}
