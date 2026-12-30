"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { adminApi } from "@/lib/api";

export default function AdminProjectsPage() {
  const router = useRouter();
  const [projects, setProjects] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    published: 0,
    drafts: 0,
    featured: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const data = await adminApi.listProjects();
      setProjects(data.projects || []);
      setSummary(data.summary);
    } catch (err) {
      if (err.status === 401) {
        router.replace("/admin/login");
        return;
      }
      setError(err.message || "Failed to load projects.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleTogglePublished(project) {
    setBusyId(project._id);
    setError("");
    try {
      await adminApi.toggleProjectStatus(project._id, !project.published);
      await load();
    } catch (err) {
      setError(err.message || "Could not update publish status.");
    } finally {
      setBusyId("");
    }
  }

  async function handleToggleFeatured(project) {
    setBusyId(project._id);
    setError("");
    try {
      await adminApi.toggleProjectFeatured(project._id, !project.featured);
      await load();
    } catch (err) {
      setError(err.message || "Could not update featured status.");
    } finally {
      setBusyId("");
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setBusyId(deleteTarget._id);
    setError("");
    try {
      await adminApi.deleteProject(deleteTarget._id);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      setError(err.message || "Could not delete project.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <AdminShell
      title="Projects"
      subtitle="Create, edit, publish, feature, and manage all portfolio projects."
      actions={
        <Link href="/admin/projects/new" className="form-submit type-mono-bold">
          + ADD PROJECT
        </Link>
      }
    >
      {error && (
        <div className="alert-error type-body" role="alert">
          {error}
        </div>
      )}

      <div className="admin-stats-grid" style={{ marginBottom: "28px" }}>
        <div className="admin-stat-card">
          <span className="type-mono" style={{ color: "var(--muted)" }}>
            TOTAL
          </span>
          <span className="admin-stat-value tabular">{summary.total}</span>
        </div>
        <div className="admin-stat-card">
          <span className="type-mono" style={{ color: "var(--muted)" }}>
            PUBLISHED
          </span>
          <span className="admin-stat-value tabular">{summary.published}</span>
        </div>
        <div className="admin-stat-card">
          <span className="type-mono" style={{ color: "var(--muted)" }}>
            DRAFTS
          </span>
          <span className="admin-stat-value tabular">{summary.drafts}</span>
        </div>
        <div className="admin-stat-card">
          <span className="type-mono" style={{ color: "var(--muted)" }}>
            FEATURED
          </span>
          <span className="admin-stat-value tabular">{summary.featured}</span>
        </div>
      </div>

      {loading ? (
        <p className="type-mono" style={{ color: "var(--muted)" }}>
          [ LOADING PROJECTS ]
        </p>
      ) : projects.length === 0 ? (
        <div className="state-box">
          <p className="type-mono-bold">[ NO PROJECTS YET ]</p>
          <p className="type-body type-body-muted">
            Add your first project to populate the public portfolio.
          </p>
          <Link href="/admin/projects/new" className="form-submit type-mono-bold">
            + ADD PROJECT
          </Link>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr className="type-mono">
                <th>PROJECT</th>
                <th>CATEGORY</th>
                <th>STATUS</th>
                <th>FEATURED</th>
                <th>UPDATED</th>
                <th style={{ textAlign: "right" }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((project) => (
                <tr key={project._id}>
                  <td>
                    <div className="admin-project-cell">
                      <div className="admin-thumb">
                        {project.coverImage ? (
                          <img src={project.coverImage} alt={project.title} />
                        ) : (
                          <span className="type-mono" style={{ fontSize: "9px" }}>
                            —
                          </span>
                        )}
                      </div>
                      <div>
                        <p className="type-body" style={{ fontWeight: 600 }}>
                          {project.title}
                        </p>
                        <p className="type-mono" style={{ color: "var(--muted)", fontSize: "10px" }}>
                          /{project.slug}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="type-mono">{project.category}</td>
                  <td>
                    <button
                      type="button"
                      disabled={busyId === project._id}
                      onClick={() => handleTogglePublished(project)}
                      className={`admin-status-pill type-mono ${
                        project.published ? "admin-status-pill--solid" : ""
                      }`.trim()}
                    >
                      {project.published ? "PUBLISHED" : "DRAFT"}
                    </button>
                  </td>
                  <td>
                    <button
                      type="button"
                      disabled={busyId === project._id}
                      onClick={() => handleToggleFeatured(project)}
                      className={`admin-status-pill type-mono ${
                        project.featured ? "admin-status-pill--solid" : ""
                      }`.trim()}
                    >
                      {project.featured ? "FEATURED" : "STANDARD"}
                    </button>
                  </td>
                  <td className="type-mono tabular" style={{ color: "var(--muted)" }}>
                    {new Date(project.updatedAt).toLocaleDateString()}
                  </td>
                  <td style={{ textAlign: "right" }}>
                    <div className="admin-row-actions">
                      <Link
                        href={`/admin/projects/edit/${project._id}`}
                        className="type-mono-bold admin-action-link"
                      >
                        EDIT
                      </Link>
                      <button
                        type="button"
                        disabled={busyId === project._id}
                        onClick={() => setDeleteTarget(project)}
                        className="type-mono-bold admin-action-danger"
                      >
                        DELETE
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {deleteTarget && (
        <div
          className="admin-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm delete project"
        >
          <div className="admin-modal">
            <p className="type-mono-bold">[ CONFIRM DELETE ]</p>
            <p className="type-body type-body-muted">
              Are you sure you want to permanently delete{" "}
              <strong style={{ color: "var(--fg)" }}>{deleteTarget.title}</strong>?
              Unreferenced uploaded images will be removed safely.
            </p>
            <div style={{ display: "flex", gap: "12px", marginTop: "8px" }}>
              <button
                type="button"
                disabled={busyId === deleteTarget._id}
                onClick={confirmDelete}
                className="form-submit type-mono-bold"
              >
                {busyId === deleteTarget._id ? "DELETING..." : "DELETE PROJECT"}
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="form-secondary type-mono-bold"
              >
                CANCEL
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
