"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { adminApi } from "@/lib/api";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [projectSummary, setProjectSummary] = useState({
    total: 0,
    published: 0,
    drafts: 0,
    featured: 0,
  });
  const [inquirySummary, setInquirySummary] = useState({
    total: 0,
    new: 0,
    inProgress: 0,
    completed: 0,
  });
  const [recentInquiries, setRecentInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [projData, inqData] = await Promise.all([
        adminApi.listProjects(),
        adminApi.listInquiries({ page: 1, limit: 5, sort: "newest" }),
      ]);
      setProjectSummary(projData.summary);
      setInquirySummary(inqData.summary);
      setRecentInquiries(inqData.inquiries || []);
    } catch (err) {
      if (err.status === 401) {
        router.replace("/admin/login");
        return;
      }
      setError(err.message || "Failed to load dashboard summary.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <AdminShell
      title="Dashboard"
      subtitle="Overview of your dynamic QUBIX projects and client inquiries."
      actions={
        <Link href="/admin/projects/new" className="form-submit type-mono-bold">
          + NEW PROJECT
        </Link>
      }
    >
      {error && (
        <div className="alert-error type-body" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <p className="type-mono" style={{ color: "var(--muted)" }}>
          [ LOADING METRICS ]
        </p>
      ) : (
        <>
          {projectSummary.total === 0 && inquirySummary.total === 0 && (
            <div className="state-box" style={{ marginBottom: "28px" }}>
              <p className="type-mono-bold">[ EMPTY DATABASE ]</p>
              <p className="type-body type-body-muted">
                Your dashboard will display real data as projects and inquiries are added.
              </p>
            </div>
          )}

          <section aria-label="Project Summary">
            <p className="type-mono-bold" style={{ marginBottom: "12px" }}>
              [ PROJECTS ]
            </p>
            <div className="admin-stats-grid">
              <div className="admin-stat-card">
                <span className="type-mono" style={{ color: "var(--muted)" }}>
                  TOTAL PROJECTS
                </span>
                <span className="admin-stat-value tabular">
                  {projectSummary.total}
                </span>
              </div>
              <div className="admin-stat-card">
                <span className="type-mono" style={{ color: "var(--muted)" }}>
                  PUBLISHED
                </span>
                <span className="admin-stat-value tabular">
                  {projectSummary.published}
                </span>
              </div>
              <div className="admin-stat-card">
                <span className="type-mono" style={{ color: "var(--muted)" }}>
                  DRAFTS
                </span>
                <span className="admin-stat-value tabular">
                  {projectSummary.drafts}
                </span>
              </div>
              <div className="admin-stat-card">
                <span className="type-mono" style={{ color: "var(--muted)" }}>
                  FEATURED
                </span>
                <span className="admin-stat-value tabular">
                  {projectSummary.featured}
                </span>
              </div>
            </div>
          </section>

          <section aria-label="Inquiry Summary" style={{ marginTop: "36px" }}>
            <p className="type-mono-bold" style={{ marginBottom: "12px" }}>
              [ INQUIRIES ]
            </p>
            <div className="admin-stats-grid">
              <div className="admin-stat-card">
                <span className="type-mono" style={{ color: "var(--muted)" }}>
                  TOTAL INQUIRIES
                </span>
                <span className="admin-stat-value tabular">
                  {inquirySummary.total}
                </span>
              </div>
              <div className="admin-stat-card">
                <span className="type-mono" style={{ color: "var(--muted)" }}>
                  NEW
                </span>
                <span className="admin-stat-value tabular">
                  {inquirySummary.new}
                </span>
              </div>
              <div className="admin-stat-card">
                <span className="type-mono" style={{ color: "var(--muted)" }}>
                  IN PROGRESS
                </span>
                <span className="admin-stat-value tabular">
                  {inquirySummary.inProgress}
                </span>
              </div>
              <div className="admin-stat-card">
                <span className="type-mono" style={{ color: "var(--muted)" }}>
                  COMPLETED
                </span>
                <span className="admin-stat-value tabular">
                  {inquirySummary.completed}
                </span>
              </div>
            </div>
          </section>

          <section style={{ marginTop: "40px" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "16px",
              }}
            >
              <p className="type-mono-bold">[ RECENT INQUIRIES ]</p>
              <Link href="/admin/inquiries" className="type-mono admin-nav-link">
                VIEW ALL →
              </Link>
            </div>

            {recentInquiries.length === 0 ? (
              <div className="state-box">
                <p className="type-body type-body-muted">
                  No inquiries received yet.
                </p>
              </div>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr className="type-mono">
                      <th>CLIENT</th>
                      <th>EMAIL</th>
                      <th>PROJECT TYPE</th>
                      <th>DATE</th>
                      <th>STATUS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentInquiries.map((inq) => (
                      <tr key={inq._id}>
                        <td className="type-body" style={{ fontWeight: 600 }}>
                          {inq.name}
                        </td>
                        <td className="type-body type-body-muted">
                          {inq.email}
                        </td>
                        <td className="type-mono">{inq.projectType}</td>
                        <td className="type-mono tabular" style={{ color: "var(--muted)" }}>
                          {new Date(inq.createdAt).toLocaleDateString()}
                        </td>
                        <td>
                          <span className="admin-status-pill type-mono">
                            {inq.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </AdminShell>
  );
}
