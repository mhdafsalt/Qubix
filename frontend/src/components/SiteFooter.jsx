"use client";

import React from "react";
import { BracketLink } from "@/components/BracketLink";
import { NAV_ITEMS, SITE } from "@/data/qubix";

export function SiteFooter() {
  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <footer className="site-footer" aria-label="Footer">
      <div className="container-inner footer-inner">
        <div className="footer-grid">
          <div className="footer-copy">
            <p className="type-mono-bold">{SITE.brand}</p>
            <p
              className="type-body type-body-muted"
              style={{ marginTop: "8px", maxWidth: "280px" }}
            >
              {SITE.category}
            </p>
            <p
              className="type-body type-body-muted"
              style={{ marginTop: "6px", maxWidth: "280px" }}
            >
              {SITE.tagline}
            </p>
          </div>

          <div className="footer-sitemap">
            <div className="footer-group">
              <p className="type-mono-bold">[ NAVIGATION ]</p>
              <div className="footer-links">
                {NAV_ITEMS.map((item) => (
                  <BracketLink
                    key={item.href}
                    href={item.href}
                    variant="underline"
                  >
                    {item.label}
                  </BracketLink>
                ))}
              </div>
            </div>
          </div>

          {(SITE.socials.some((s) => Boolean(s.url)) || SITE.contact.email) && (
            <div className="footer-socials">
              {SITE.socials.some((s) => Boolean(s.url)) && (
                <div className="footer-group">
                  <p className="type-mono-bold">[ SOCIALS ]</p>
                  <div className="footer-links">
                    {SITE.socials
                      .filter((social) => Boolean(social.url))
                      .map((social) => (
                        <BracketLink
                          key={social.label}
                          href={social.url}
                          variant="underline"
                          external
                        >
                          {social.label.toUpperCase()}
                        </BracketLink>
                      ))}
                  </div>
                </div>
              )}

              {SITE.contact.email && (
                <div className="footer-group">
                  <p className="type-mono-bold">[ CONTACT ]</p>
                  <div className="footer-links">
                    <BracketLink
                      href={`mailto:${SITE.contact.email}`}
                      variant="underline"
                    >
                      {SITE.contact.email.toUpperCase()}
                    </BracketLink>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="footer-top-cell">
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="back-to-top type-mono-bold"
              suppressHydrationWarning
            >
              <svg
                width="11"
                height="11"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M17.25 10.25L12 4.75L6.75 10.25"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M12 19.25V5.75"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>BACK TO TOP</span>
            </button>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="type-mono" style={{ color: "var(--muted)" }}>
            {SITE.copyright}
          </p>
          <p className="type-mono" style={{ color: "var(--muted)" }}>
            {SITE.heroSupporting}
          </p>
        </div>
      </div>
    </footer>
  );
}
