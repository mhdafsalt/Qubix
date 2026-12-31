import React from "react";
import { CornerMark } from "@/components/CornerMark";
import { ServicesSection } from "@/components/ServicesSection";
import { ContactSection } from "@/components/ContactSection";
import { ABOUT, SITE } from "@/data/qubix";

export const metadata = {
  title: `About — ${SITE.brand} | Software Development & UI/UX Design`,
  description: ABOUT.intro,
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    type: "website",
    title: `About — ${SITE.brand}`,
    description: ABOUT.intro,
  },
};

export default function AboutPage() {
  return (
    <>
      <div className="container-inner subpage-top">
        <div
          style={{
            position: "relative",
            padding: "24px 0 48px",
            display: "flex",
            flexDirection: "column",
            gap: "36px",
          }}
        >
          <div className="grid-12" style={{ rowGap: "16px" }}>
            <div className="hero-title-spacer" aria-hidden="true" />
            <div className="hero-title">
              <p className="type-mono-bold hero-brand-label">{ABOUT.heading}</p>
              <h1 className="type-display">{SITE.brand}</h1>
            </div>
          </div>

          <div className="grid-12" style={{ rowGap: "24px" }}>
            <div className="hero-spacer-left" aria-hidden="true" />
            <div
              className="about-span-col"
              style={{ gridColumn: "span 6", maxWidth: "620px" }}
            >
              <p
                className="type-body"
                style={{ fontSize: "17px", lineHeight: 1.45 }}
              >
                {ABOUT.intro}
              </p>
            </div>
          </div>

          <CornerMark position="tl" />
          <CornerMark position="tr" />
          <CornerMark position="bl" />
          <CornerMark position="br" />
        </div>

        <section
          className="subpage-divider"
          style={{ padding: "56px 0" }}
          aria-label="About QUBIX details"
        >
          <div className="grid-12" style={{ rowGap: "40px" }}>
            <div className="about-span-col" style={{ gridColumn: "span 3" }}>
              <h2 className="type-mono-bold" style={{ marginBottom: "16px" }}>
                [ {ABOUT.whatWeDoTitle.toUpperCase()} ]
              </h2>
              <p className="type-body type-body-muted">{ABOUT.whatWeDo}</p>
            </div>

            <div className="about-span-col" style={{ gridColumn: "span 4" }}>
              <h2 className="type-mono-bold" style={{ marginBottom: "16px" }}>
                [ {ABOUT.approachTitle.toUpperCase()} ]
              </h2>
              <ol className="about-list about-list--numbered">
                {ABOUT.approach.map((step, i) => (
                  <li
                    key={step}
                    className="type-body type-body-muted case-list-item"
                  >
                    <span
                      className="type-mono tabular"
                      style={{ color: "var(--muted)" }}
                    >
                      0{i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="about-span-col" style={{ gridColumn: "span 3" }}>
              <h2 className="type-mono-bold" style={{ marginBottom: "16px" }}>
                [ {ABOUT.focusTitle.toUpperCase()} ]
              </h2>
              <ul className="about-list">
                {ABOUT.focus.map((item) => (
                  <li key={item} className="type-body type-body-muted">
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="about-span-col" style={{ gridColumn: "span 2" }}>
              <h2 className="type-mono-bold" style={{ marginBottom: "16px" }}>
                [ {ABOUT.goalTitle.toUpperCase()} ]
              </h2>
              <p className="type-body type-body-muted">{ABOUT.goal}</p>
            </div>
          </div>
        </section>
      </div>

      <ServicesSection />
      <ContactSection />
    </>
  );
}
