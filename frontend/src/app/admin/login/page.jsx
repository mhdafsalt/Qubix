"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authApi } from "@/lib/api";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await authApi.login(email.trim(), password);
      router.replace("/admin/dashboard");
    } catch (err) {
      setError(err.message || "Invalid email or password.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container-inner admin-login-wrap">
      <div className="admin-login-box">
        <p className="type-mono-bold" style={{ color: "var(--muted)" }}>
          [ QUBIX — ADMIN ACCESS ]
        </p>
        <h1 className="admin-page-title" style={{ marginTop: "10px" }}>
          Sign In
        </h1>
        <p className="type-body type-body-muted" style={{ marginTop: "8px" }}>
          Manage portfolio projects and review incoming client inquiries.
        </p>

        <form
          onSubmit={handleSubmit}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "20px",
            marginTop: "28px",
          }}
        >
          {error && (
            <div className="alert-error type-body" role="alert">
              {error}
            </div>
          )}

          <div className="form-field">
            <label
              htmlFor="admin-email"
              className="type-mono"
              style={{ color: "var(--muted)" }}
            >
              ADMIN EMAIL
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@yourdomain.com"
              className="form-input"
              suppressHydrationWarning
            />
          </div>

          <div className="form-field">
            <label
              htmlFor="admin-password"
              className="type-mono"
              style={{ color: "var(--muted)" }}
            >
              PASSWORD
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="form-input"
              suppressHydrationWarning
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="form-submit type-mono-bold"
            style={{ marginTop: "8px" }}
            suppressHydrationWarning
          >
            {submitting ? "SIGNING IN..." : "[ LOGIN ]"}
          </button>
        </form>

        <div style={{ marginTop: "24px" }}>
          <Link href="/" className="type-mono" style={{ color: "var(--muted)" }}>
            ← BACK TO PUBLIC SITE
          </Link>
        </div>
      </div>
    </div>
  );
}
