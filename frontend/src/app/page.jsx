import React from "react";
import { BracketLink } from "@/components/BracketLink";
import { CornerMark } from "@/components/CornerMark";
import { DynamicWorksShowcase } from "@/components/DynamicWorksShowcase";
import { ServicesSection } from "@/components/ServicesSection";
import { ContactSection } from "@/components/ContactSection";
import { SITE } from "@/data/qubix";

export const metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  return (
    <>
      <section className="hero-section" aria-label="Introduction">
        <div className="container-inner hero-container">
          <div className="grid-12">
            <div className="hero-title-spacer" aria-hidden="true" />
            <div className="hero-title">
              <p className="type-mono-bold hero-brand-label">
                {SITE.brandLabel}
              </p>
              <h1 className="type-display hero-heading">
                {SITE.heroHeadingLines.map((line) => (
                  <span key={line} className="hero-heading-line">
                    {line}
                  </span>
                ))}
              </h1>
            </div>
          </div>

          <div className="hero-content">
            <div className="hero-grid">
              <div className="hero-spacer-left" aria-hidden="true" />

              <div className="hero-description">
                <p className="type-body">{SITE.heroDescription}</p>
              </div>

              <div className="hero-spacer-mid" aria-hidden="true" />
              <div className="hero-spacer-left" aria-hidden="true" />

              <div className="hero-time">
                <p className="type-mono">{SITE.heroSupporting}</p>
                <p className="type-mono" style={{ color: "var(--muted)" }}>
                  {SITE.category.toUpperCase()}
                </p>
              </div>

              <div className="hero-availability">
                <div className="hero-cta-row">
                  <BracketLink
                    href={SITE.heroPrimaryCta.href}
                    variant="underline"
                    className="hero-cta-primary"
                  >
                    {SITE.heroPrimaryCta.label}
                  </BracketLink>
                  <BracketLink
                    href={SITE.heroSecondaryCta.href}
                    variant="underline"
                  >
                    {SITE.heroSecondaryCta.label}
                  </BracketLink>
                </div>
              </div>
            </div>

            <CornerMark position="tl" />
            <CornerMark position="tr" />
            <CornerMark position="bl" />
            <CornerMark position="br" />
          </div>
        </div>
      </section>

      <section
        className="works-section"
        id="projects"
        aria-label="Selected Projects"
      >
        <div className="container-inner works-container">
          <div className="grid-12 section-header-row">
            <div className="section-header-label">
              <h2 className="type-mono-bold">{SITE.projectsHeading}</h2>
            </div>
            <div className="section-header-copy">
              <p className="type-body type-body-muted">
                {SITE.projectsSupporting}
              </p>
            </div>
          </div>

          <DynamicWorksShowcase />

          <div className="works-archive-cta">
            <BracketLink href="/projects" variant="underline">
              [ EXPLORE ALL PROJECTS → ]
            </BracketLink>
          </div>

          <CornerMark position="tl" className="corner-mark--inset-left" />
          <CornerMark position="tr" className="corner-mark--inset-right" />
          <CornerMark position="bl" className="corner-mark--inset-left" />
          <CornerMark position="br" className="corner-mark--inset-right" />
        </div>
      </section>

      <ServicesSection />
      <ContactSection />
    </>
  );
}
