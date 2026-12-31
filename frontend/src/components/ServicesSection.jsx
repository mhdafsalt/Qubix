"use client";

import React, { useEffect, useRef } from "react";
import { BracketLink } from "@/components/BracketLink";
import { CornerMark } from "@/components/CornerMark";
import { SERVICE_ICONS } from "@/components/ServiceIcons";
import { SERVICES, SITE } from "@/data/qubix";

const MOBILE_MEDIA_QUERY = "(max-width: 809.98px)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export function ServicesSection() {
  const wrapperRef = useRef(null);
  const stickyRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const progressBarRef = useRef(null);
  const counterRef = useRef(null);
  const cardRefs = useRef([]);
  const iconRefs = useRef([]);

  const totalLabel = String(SERVICES.length).padStart(2, "0");

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const sticky = stickyRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!wrapper || !sticky || !viewport || !track) return;

    const mobileMq = window.matchMedia(MOBILE_MEDIA_QUERY);
    const reducedMq = window.matchMedia(REDUCED_MOTION_QUERY);

    let rafId = null;
    let maxTranslate = 0;
    let viewportWidth = 0;
    let cardCenters = [];
    let lastIndex = 1;
    let active = false;

    const resetIconStyles = () => {
      for (const el of iconRefs.current) {
        if (!el) continue;
        el.style.transform = "";
        el.style.opacity = "";
      }
    };

    const clearInlineStyles = () => {
      wrapper.style.height = "";
      track.style.transform = "";
      resetIconStyles();
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = "scaleX(0)";
      }
      if (counterRef.current) {
        counterRef.current.textContent = `01 / ${totalLabel}`;
        lastIndex = 1;
      }
    };

    const updateProgress = () => {
      rafId = null;
      if (!active) return;

      const rect = wrapper.getBoundingClientRect();
      const scrollable = Math.max(1, wrapper.offsetHeight - sticky.offsetHeight);
      const scrolled = Math.min(scrollable, Math.max(0, -rect.top));
      const progress = maxTranslate > 0 ? scrolled / scrollable : 0;
      const translateX = -(progress * maxTranslate);

      track.style.transform = `translate3d(${translateX.toFixed(2)}px, 0, 0)`;

      // Subtle scroll-linked scale & opacity focus on each centered card icon
      if (viewportWidth > 0 && cardCenters.length > 0) {
        const viewCenter = viewportWidth * 0.5;
        for (let i = 0; i < cardCenters.length; i += 1) {
          const iconEl = iconRefs.current[i];
          if (!iconEl) continue;
          const cardCenterOnScreen = cardCenters[i] + translateX;
          const dist = Math.abs(cardCenterOnScreen - viewCenter) / viewportWidth;
          const focus = Math.max(0, Math.min(1, 1 - dist * 1.15));
          const scale = 0.88 + focus * 0.14;
          const opacity = 0.42 + focus * 0.58;
          iconEl.style.transform = `scale(${scale.toFixed(3)})`;
          iconEl.style.opacity = opacity.toFixed(3);
        }
      }

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }

      if (counterRef.current) {
        const nextIndex = Math.min(
          SERVICES.length,
          Math.max(1, Math.round(progress * (SERVICES.length - 1)) + 1)
        );
        if (nextIndex !== lastIndex) {
          lastIndex = nextIndex;
          counterRef.current.textContent = `${String(nextIndex).padStart(
            2,
            "0"
          )} / ${totalLabel}`;
        }
      }
    };

    const scheduleUpdate = () => {
      if (!active || rafId !== null) return;
      rafId = window.requestAnimationFrame(updateProgress);
    };

    const measure = () => {
      if (!active) return;

      viewportWidth = viewport.clientWidth;

      const lastCard = track.lastElementChild;
      const styles = window.getComputedStyle(track);
      const paddingRight = parseFloat(styles.paddingRight) || 0;

      // Measure from the actual final card edge so right padding is respected on iOS/Chrome
      const contentWidth = lastCard
        ? lastCard.offsetLeft + lastCard.offsetWidth + paddingRight
        : track.scrollWidth;

      maxTranslate = Math.max(0, Math.ceil(contentWidth - viewportWidth));

      // Cache card centers to avoid layout reads inside the scroll rAF loop
      cardCenters = cardRefs.current.map((card) =>
        card ? card.offsetLeft + card.offsetWidth * 0.5 : 0
      );

      const stickyHeight = sticky.offsetHeight || window.innerHeight;
      wrapper.style.height =
        maxTranslate > 0 ? `${stickyHeight + maxTranslate}px` : "";

      scheduleUpdate();
    };

    const syncMode = () => {
      const shouldEnable = mobileMq.matches && !reducedMq.matches;
      if (shouldEnable === active) {
        if (active) measure();
        return;
      }

      active = shouldEnable;
      if (active) {
        measure();
      } else {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        maxTranslate = 0;
        cardCenters = [];
        clearInlineStyles();
      }
    };

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            if (active) measure();
          })
        : null;

    if (resizeObserver) {
      resizeObserver.observe(viewport);
      resizeObserver.observe(track);
    }

    syncMode();

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", syncMode, { passive: true });

    if (mobileMq.addEventListener) {
      mobileMq.addEventListener("change", syncMode);
      reducedMq.addEventListener("change", syncMode);
    } else {
      mobileMq.addListener(syncMode);
      reducedMq.addListener(syncMode);
    }

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", syncMode);
      if (mobileMq.removeEventListener) {
        mobileMq.removeEventListener("change", syncMode);
        reducedMq.removeEventListener("change", syncMode);
      } else {
        mobileMq.removeListener(syncMode);
        reducedMq.removeListener(syncMode);
      }
      clearInlineStyles();
    };
  }, [totalLabel]);

  return (
    <section
      id="services"
      className="section-band services-section"
      aria-label="Services"
    >
      <div ref={wrapperRef} className="services-scroll-wrapper">
        <div ref={stickyRef} className="services-sticky">
          <div className="container-inner section-container services-container">
            <div className="grid-12 section-header-row services-header-row">
              <div className="section-header-label">
                <h2 className="type-mono-bold">{SITE.servicesHeading}</h2>
              </div>
              <div className="section-header-copy">
                <p className="type-body type-body-muted">
                  {SITE.servicesSupporting}
                </p>
              </div>
            </div>

            <div className="services-mobile-progress" aria-hidden="true">
              <div className="services-progress-track">
                <div ref={progressBarRef} className="services-progress-bar" />
              </div>
              <span
                ref={counterRef}
                className="type-mono tabular services-progress-counter"
              >
                01 / {totalLabel}
              </span>
            </div>

            <div ref={viewportRef} className="services-track-viewport">
              <div ref={trackRef} className="services-grid">
                {SERVICES.map((service, idx) => {
                  const Icon = SERVICE_ICONS[service.index] || SERVICE_ICONS["01"];
                  return (
                    <article
                      key={service.index}
                      ref={(el) => {
                        cardRefs.current[idx] = el;
                      }}
                      className="service-cell"
                    >
                      <div className="service-card-top">
                        <span
                          className="type-mono tabular service-card-index"
                          style={{ color: "var(--muted)" }}
                        >
                          {service.index}
                        </span>
                        <span
                          className="type-mono tabular service-card-total"
                          style={{ color: "var(--muted)" }}
                        >
                          / {totalLabel}
                        </span>
                      </div>

                      <div className="service-card-visual" aria-hidden="true">
                        <div
                          ref={(el) => {
                            iconRefs.current[idx] = el;
                          }}
                          className="service-card-icon-wrap"
                        >
                          <Icon className="service-card-icon" />
                        </div>
                      </div>

                      <div className="service-card-body">
                        <h3 className="service-title">{service.title}</h3>
                        <p className="type-body type-body-muted service-desc">
                          {service.description}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            <div className="services-mobile-cta">
              <div className="services-mobile-cta-copy">
                <p className="type-mono-bold">{SITE.contactHeading}</p>
                <p className="type-body type-body-muted services-mobile-cta-desc">
                  {SITE.contactSupporting}
                </p>
              </div>
              <BracketLink
                href={SITE.heroSecondaryCta.href}
                variant="underline"
              >
                {SITE.heroSecondaryCta.label}
              </BracketLink>
            </div>

            <CornerMark
              position="tl"
              className="corner-mark--inset-left services-corner-mark"
            />
            <CornerMark
              position="tr"
              className="corner-mark--inset-right services-corner-mark"
            />
            <CornerMark
              position="bl"
              className="corner-mark--inset-left services-corner-mark"
            />
            <CornerMark
              position="br"
              className="corner-mark--inset-right services-corner-mark"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
