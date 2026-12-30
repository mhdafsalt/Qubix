import React from "react";
import { CornerMark } from "@/components/CornerMark";
import { SERVICES, SITE } from "@/data/qubix";

export function ServicesSection() {
  return (
    <section id="services" className="section-band" aria-label="Services">
      <div className="container-inner section-container">
        <div className="grid-12 section-header-row">
          <div className="section-header-label">
            <h2 className="type-mono-bold">{SITE.servicesHeading}</h2>
          </div>
          <div className="section-header-copy">
            <p className="type-body type-body-muted">{SITE.servicesSupporting}</p>
          </div>
        </div>

        <div className="services-grid">
          {SERVICES.map((service) => (
            <article key={service.index} className="service-cell">
              <span
                className="type-mono tabular"
                style={{ color: "var(--muted)" }}
              >
                {service.index}
              </span>
              <h3 className="service-title">{service.title}</h3>
              <p className="type-body type-body-muted">{service.description}</p>
            </article>
          ))}
        </div>

        <CornerMark position="tl" className="corner-mark--inset-left" />
        <CornerMark position="tr" className="corner-mark--inset-right" />
        <CornerMark position="bl" className="corner-mark--inset-left" />
        <CornerMark position="br" className="corner-mark--inset-right" />
      </div>
    </section>
  );
}
