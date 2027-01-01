"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authApi } from "@/lib/api";

const ADMIN_NAV = [
  { label: "DASHBOARD", href: "/admin/dashboard" },
  { label: "PROJECTS", href: "/admin/projects" },
  { label: "NEW PROJECT", href: "/admin/projects/new" },
  { label: "INQUIRIES", href: "/admin/inquiries" },
];


export function AdminShell({ title, subtitle, children, actions }) {
  const router = useRouter();
  const pathname = usePathname();
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let active = true;
    authApi
      .me()
      .then((data) => {
        if (!active) return;
        setAdmin(data.admin);
        setChecking(false);
      })
      .catch(() => {
        if (!active) return;
        router.replace("/admin/login");
      });
    return () => {
      active = false;
    };
  }, [router]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await authApi.logout();
    } finally {
      router.replace("/admin/login");
    }
  }

  function isActive(href) {
    if (!pathname) return false;
    if (href === "/admin/projects") {
      return (
        pathname === "/admin/projects" ||
        pathname === "/admin/projects/" ||
        pathname.startsWith("/admin/projects/edit")
      );
    }
    return pathname === href || pathname === `${href}/`;
  }

  if (checking) {
    return (
      <div className="container-inner admin-shell-loading">
        <p className="type-mono-bold">[ VERIFYING ADMIN SESSION ]</p>
      </div>
    );
  }

  return (
    <div className="admin-wrapper">
      <div className="container-inner admin-container">
        <nav className="admin-topbar" aria-label="Admin Navigation">
          <div className="admin-topbar-links">
            <span className="type-mono-bold admin-badge">[ ADMIN ]</span>
            {ADMIN_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`type-mono-bold admin-nav-link ${
                  isActive(item.href) ? "admin-nav-link--active" : ""
                }`.trim()}
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="admin-topbar-actions">
            <span className="type-mono admin-user-email">
              {admin?.email}
            </span>
            <Link href="/" className="type-mono admin-nav-link">
              VIEW SITE ↗
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="type-mono-bold admin-logout-btn"
            >
              {loggingOut ? "..." : "LOGOUT"}
            </button>
          </div>
        </nav>

        <header className="admin-page-header">
          <div>
            <h1 className="admin-page-title">{title}</h1>
            {subtitle && (
              <p className="type-body type-body-muted" style={{ marginTop: "6px" }}>
                {subtitle}
              </p>
            )}
          </div>
          {actions && <div className="admin-header-actions">{actions}</div>}
        </header>

        <div className="admin-content">{children}</div>
      </div>
    </div>
  );
}
