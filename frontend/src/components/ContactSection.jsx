"use client";

import React, { useState } from "react";
import { BUDGET_RANGES, INQUIRY_PROJECT_TYPES, SITE } from "@/data/qubix";
import { publicApi } from "@/lib/api";

export function ContactSection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [projectType, setProjectType] = useState(INQUIRY_PROJECT_TYPES[0]);
  const [budget, setBudget] = useState(BUDGET_RANGES[0]);
  const [message, setMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await publicApi.submitContact({
        name: name.trim(),
        email: email.trim(),
        businessName: businessName.trim(),
        projectType,
        budget,
        message: message.trim(),
      });
      setSubmitted(true);
      setName("");
      setEmail("");
      setBusinessName("");
      setProjectType(INQUIRY_PROJECT_TYPES[0]);
      setBudget(BUDGET_RANGES[0]);
      setMessage("");
    } catch (err) {
      setError(
        err.message ||
          "Could not submit your inquiry right now. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="contact"
      className="section-band"
      style={{ paddingBottom: "96px" }}
      aria-label="Client Inquiries"
    >
      <div className="container-inner section-container">
        <div className="grid-12" style={{ rowGap: "40px" }}>
          <div className="contact-label-col" style={{ gridColumn: "span 3" }}>
            <h2 className="type-mono-bold">{SITE.contactHeading}</h2>
          </div>

          <div
            className="contact-info-col"
            style={{
              gridColumn: "span 4",
              display: "flex",
              flexDirection: "column",
              gap: "24px",
            }}
          >
            <p
              className="type-body type-body-muted"
              style={{ maxWidth: "360px" }}
            >
              {SITE.contactSupporting}
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <span className="type-mono" style={{ color: "var(--muted)" }}>
                STATUS
              </span>
              <p className="type-body">{SITE.contact.availabilityNote}</p>
            </div>

            {SITE.contact.email && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                  alignItems: "flex-start",
                }}
              >
                <span className="type-mono" style={{ color: "var(--muted)" }}>
                  EMAIL
                </span>
                <a
                  href={`mailto:${SITE.contact.email}`}
                  className="type-mono-bold"
                >
                  {SITE.contact.email.toUpperCase()}
                </a>
              </div>
            )}

            {SITE.socials.some((s) => Boolean(s.url)) && (
              <div
                style={{ display: "flex", flexDirection: "column", gap: "10px" }}
              >
                <span className="type-mono" style={{ color: "var(--muted)" }}>
                  SOCIALS
                </span>
                <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
                  {SITE.socials
                    .filter((social) => Boolean(social.url))
                    .map((social) => (
                      <a
                        key={social.label}
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="type-mono-bold"
                      >
                        {social.label.toUpperCase()}
                      </a>
                    ))}
                </div>
              </div>
            )}
          </div>

          <div className="contact-form-col" style={{ gridColumn: "span 5" }}>
            {submitted ? (
              <div className="inquiry-draft-box">
                <p className="type-mono-bold">[ INQUIRY RECEIVED ]</p>
                <p className="type-body type-body-muted">
                  Thank you for reaching out. Your project inquiry has been
                  saved and will be reviewed shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="form-secondary type-mono-bold"
                >
                  SEND ANOTHER INQUIRY
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                style={{ display: "flex", flexDirection: "column", gap: "20px" }}
              >
                {error && (
                  <div className="alert-error type-body" role="alert">
                    {error}
                  </div>
                )}

                <div className="form-row-2">
                  <div className="form-field">
                    <label
                      htmlFor="contact-name"
                      className="type-mono"
                      style={{ color: "var(--muted)" }}
                    >
                      NAME *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      maxLength={120}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="form-input"
                      suppressHydrationWarning
                    />
                  </div>

                  <div className="form-field">
                    <label
                      htmlFor="contact-email"
                      className="type-mono"
                      style={{ color: "var(--muted)" }}
                    >
                      EMAIL *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      maxLength={180}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@domain.com"
                      className="form-input"
                      suppressHydrationWarning
                    />
                  </div>
                </div>

                <div className="form-field">
                  <label
                    htmlFor="contact-brand"
                    className="type-mono"
                    style={{ color: "var(--muted)" }}
                  >
                    BUSINESS / BRAND NAME (OPTIONAL)
                  </label>
                  <input
                    id="contact-brand"
                    type="text"
                    maxLength={160}
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="Company or brand name"
                    className="form-input"
                    suppressHydrationWarning
                  />
                </div>

                <div className="form-row-2">
                  <div className="form-field">
                    <label
                      htmlFor="contact-type"
                      className="type-mono"
                      style={{ color: "var(--muted)" }}
                    >
                      PROJECT TYPE *
                    </label>
                    <select
                      id="contact-type"
                      value={projectType}
                      onChange={(e) => setProjectType(e.target.value)}
                      className="form-select"
                      suppressHydrationWarning
                    >
                      {INQUIRY_PROJECT_TYPES.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-field">
                    <label
                      htmlFor="contact-budget"
                      className="type-mono"
                      style={{ color: "var(--muted)" }}
                    >
                      BUDGET RANGE (OPTIONAL)
                    </label>
                    <select
                      id="contact-budget"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      className="form-select"
                      suppressHydrationWarning
                    >
                      {BUDGET_RANGES.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-field">
                  <label
                    htmlFor="contact-details"
                    className="type-mono"
                    style={{ color: "var(--muted)" }}
                  >
                    PROJECT DETAILS *
                  </label>
                  <textarea
                    id="contact-details"
                    required
                    maxLength={4000}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us about your goals, pages, timeline, or features..."
                    className="form-textarea"
                  />
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "16px",
                    flexWrap: "wrap",
                  }}
                >
                  <button
                    type="submit"
                    disabled={submitting}
                    className="form-submit type-mono-bold"
                    suppressHydrationWarning
                  >
                    {submitting ? "SUBMITTING..." : "[ START A PROJECT ]"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
