import React from "react";
import { CornerMark } from "@/components/CornerMark";
import { ProjectsArchive } from "@/components/ProjectsArchive";
import { ContactSection } from "@/components/ContactSection";
import { SITE } from "@/data/qubix";

export const metadata = {
  title: `Projects — ${SITE.brand} | Software Development & UI/UX Design`,
  description:
    "Explore published website development, UI/UX design, e-commerce, landing page, and web application projects by QUBIX.",
  alternates: {
    canonical: "/projects",
  },
};

export default function ProjectsPage() {
  return (
    <>
      <div className="container-inner subpage-top">
        <div
          style={{
            position: "relative",
            padding: "24px 0 48px",
            display: "flex",
            flexDirection: "column",
            gap: "24px",
          }}
        >
          <div className="grid-12" style={{ rowGap: "16px" }}>
            <div className="hero-title-spacer" aria-hidden="true" />
            <div className="hero-title">
              <p className="type-mono-bold hero-brand-label">
                {SITE.projectsHeading}
              </p>
              <h1 className="type-display">PROJECTS</h1>
            </div>
          </div>

          <div className="grid-12" style={{ rowGap: "16px" }}>
            <div className="hero-spacer-left" aria-hidden="true" />
            <div className="hero-description">
              <p className="type-body type-body-muted">
                {SITE.projectsSupporting}
              </p>
            </div>
          </div>

          <CornerMark position="tl" />
          <CornerMark position="tr" />
          <CornerMark position="bl" />
          <CornerMark position="br" />
        </div>

        <ProjectsArchive />
      </div>

      <ContactSection />
    </>
  );
}
