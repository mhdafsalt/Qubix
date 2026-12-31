"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BracketLink } from "@/components/BracketLink";
import { ThemeToggle } from "@/components/ThemeToggle";
import { NAV_ITEMS, SITE } from "@/data/qubix";

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(e) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  function isActive(href) {
    if (href === "/") return pathname === "/";
    if (href === "/projects") return pathname?.startsWith("/projects") ?? false;
    if (href === "/about") return pathname === "/about" || pathname === "/about/";
    return false;
  }

  return (
    <>
      <header className="site-header" aria-label="Primary Navigation">
        <div className="container-inner site-header-inner">
          <div className="nav-grid">
            <div className="nav-name">
              <BracketLink href="/" variant="underline">
                [ {SITE.brand} ]
              </BracketLink>
            </div>

            <nav className="nav-links" aria-label="Primary">
              {NAV_ITEMS.map((item) => (
                <BracketLink
                  key={item.href}
                  href={item.href}
                  variant="brackets"
                  active={isActive(item.href)}
                >
                  {item.label}
                </BracketLink>
              ))}
            </nav>

            <div className="nav-mobile-trigger">
              <button
                type="button"
                aria-expanded={menuOpen}
                aria-controls="mobile-nav-drawer"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="type-mono-bold nav-menu-btn"
                suppressHydrationWarning
              >
                {menuOpen ? "[ CLOSE ]" : "[ MENU ]"}
              </button>
            </div>

            <div className="nav-theme-row">
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          className="mobile-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <div className="container-inner mobile-drawer-inner">
            <div className="mobile-drawer-links">
              {NAV_ITEMS.map((item, idx) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`mobile-drawer-link ${isActive(item.href) ? "mobile-drawer-link--active" : ""}`.trim()}
                >
                  <span
                    className="type-mono tabular"
                    style={{ color: "var(--muted)" }}
                  >
                    0{idx + 1}
                  </span>
                  <span className="mobile-drawer-label">{item.label}</span>
                </Link>
              ))}
            </div>

            <div className="mobile-drawer-footer">
              <p className="type-mono" style={{ color: "var(--muted)" }}>
                {SITE.brandLabel}
              </p>
              <p className="type-mono">{SITE.heroSupporting}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
