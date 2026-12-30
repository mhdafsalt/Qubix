"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { INQUIRY_STATUSES } from "@/data/qubix";
import { adminApi } from "@/lib/api";

export default function AdminInquiriesPage() {
  const router = useRouter();
  const [inquiries, setInquiries] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    new: 0,
    inProgress: 0,
    completed: 0,
  });
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selected, setSelected] = useState(null);
  const [notesDraft, setNotesDraft] = useState("");
  const [statusDraft, setStatusDraft] = useState("New");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const data = await adminApi.listInquiries({
        status: statusFilter,
        q: search.trim(),
        sort,
        limit: 50,
      });
      setInquiries(data.inquiries || []);
      setSummary(data.summary);
    } catch (err) {
      if (err.status === 401) {
        router.replace("/admin/login");
        return;
      }
      setError(err.message || "Failed to load inquiries.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [statusFilter, sort]);

  function openInquiry(inq) {
    setSelected(inq);
    setNotesDraft(inq.notes || "");
    setStatusDraft(inq.status);
  }

  async function handleMarkRead(inq) {
    setSaving(true);
    setError("");
    try {
      const data = await adminApi.updateInquiry(inq._id, { status: "Read" });
      if (selected?._id === inq._id) {
        setSelected(data.inquiry);
        setStatusDraft("Read");
      }
      await load();
    } catch (err) {
      setError(err.message || "Could not update inquiry.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveDetails(overrideStatus) {
    if (!selected) return;
    setSaving(true);
    setError("");
    try {
      const nextStatus = overrideStatus || statusDraft;
      const data = await adminApi.updateInquiry(selected._id, {
        status: nextStatus,
        notes: notesDraft,
      });
      setSelected(data.inquiry);
      setStatusDraft(data.inquiry.status);
      await load();
    } catch (err) {
      setError(err.message || "Could not save inquiry updates.");
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setSaving(true);
    setError("");
    try {
      await adminApi.deleteInquiry(deleteTarget._id);
      if (selected?._id === deleteTarget._id) {
        setSelected(null);
      }
      setDeleteTarget(null);
      await load();
    } catch (err) {
      setError(err.message || "Could not delete inquiry.");
    } finally {
      setSaving(false);
    }
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    load();
  }

  return (
    <AdminShell
      title="Inquiries"
      subtitle="Review contact form submissions, update statuses, and manage private notes."
      actions={
        <button
          type="button"
          onClick={load}
          className="form-secondary type-mono-bold"
        >
          REFRESH
        </button>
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
            TOTAL INQUIRIES
          </span>
          <span className="admin-stat-value tabular">{summary.total}</span>
        </div>
        <div className="admin-stat-card">
          <span className="type-mono" style={{ color: "var(--muted)" }}>
            NEW
          </span>
          <span className="admin-stat-value tabular">{summary.new}</span>
        </div>
        <div className="admin-stat-card">
          <span className="type-mono" style={{ color: "var(--muted)" }}>
            IN PROGRESS
          </span>
          <span className="admin-stat-value tabular">{summary.inProgress}</span>
        </div>
        <div className="admin-stat-card">
          <span className="type-mono" style={{ color: "var(--muted)" }}>
            COMPLETED
          </span>
          <span className="admin-stat-value tabular">{summary.completed}</span>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="admin-filters-bar">
        <form onSubmit={handleSearchSubmit} className="admin-search-form">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search client, email, brand, or message..."
            className="form-input"
            style={{ minWidth: "240px" }}
          />
          <button type="submit" className="form-secondary type-mono-bold">
            SEARCH
          </button>
        </form>

        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="form-select"
            style={{ width: "auto", minWidth: "150px" }}
          >
            <option value="ALL">All Statuses</option>
            {INQUIRY_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort inquiries"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="form-select"
            style={{ width: "auto", minWidth: "140px" }}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
      </div>

      {loading ? (
        <p className="type-mono" style={{ color: "var(--muted)" }}>
          [ LOADING INQUIRIES ]
        </p>
      ) : inquiries.length === 0 ? (
        <div className="state-box">
          <p className="type-mono-bold">[ NO INQUIRIES RECEIVED YET ]</p>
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
                <th>BRAND</th>
                <th>TYPE</th>
                <th>DATE</th>
                <th>STATUS</th>
                <th style={{ textAlign: "right" }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {inquiries.map((inq) => (
                <tr key={inq._id}>
                  <td className="type-body" style={{ fontWeight: 600 }}>
                    {inq.name}
                  </td>
                  <td className="type-body type-body-muted">{inq.email}</td>
                  <td className="type-body type-body-muted">
                    {inq.businessName || "—"}
                  </td>
                  <td className="type-mono">{inq.projectType}</td>
                  <td
                    className="type-mono tabular"
                    style={{ color: "var(--muted)" }}
                  >
                    {new Date(inq.createdAt).toLocaleDateString()}
                  </td>
                  <td>
                    <span
                      className={`admin-status-pill type-mono ${
                        inq.status === "New" ? "admin-status-pill--solid" : ""
                      }`.trim()}
                    >
                      {inq.status}
                    </span>
                  </td>
                  <td style={{ textAlign: "right" }}>
                    <div className="admin-row-actions">
                      <button
                        type="button"
                        onClick={() => openInquiry(inq)}
                        className="type-mono-bold admin-action-link"
                      >
                        VIEW
                      </button>
                      {inq.status === "New" && (
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleMarkRead(inq)}
                          className="type-mono admin-action-link"
                        >
                          READ
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => setDeleteTarget(inq)}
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

      {/* Inquiry Detail Modal */}
      {selected && (
        <div
          className="admin-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Inquiry details"
        >
          <div className="admin-modal admin-modal--wide">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "12px",
              }}
            >
              <p className="type-mono-bold">[ INQUIRY DETAILS ]</p>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="type-mono-bold"
              >
                [ CLOSE ]
              </button>
            </div>

            <div className="admin-detail-grid">
              <div>
                <span className="type-mono" style={{ color: "var(--muted)" }}>
                  CLIENT
                </span>
                <p className="type-body" style={{ fontWeight: 600 }}>
                  {selected.name}
                </p>
              </div>
              <div>
                <span className="type-mono" style={{ color: "var(--muted)" }}>
                  EMAIL
                </span>
                <p className="type-body">{selected.email}</p>
              </div>
              <div>
                <span className="type-mono" style={{ color: "var(--muted)" }}>
                  BUSINESS / BRAND
                </span>
                <p className="type-body">{selected.businessName || "—"}</p>
              </div>
              <div>
                <span className="type-mono" style={{ color: "var(--muted)" }}>
                  PROJECT TYPE
                </span>
                <p className="type-body">{selected.projectType}</p>
              </div>
              <div>
                <span className="type-mono" style={{ color: "var(--muted)" }}>
                  BUDGET RANGE
                </span>
                <p className="type-body">{selected.budget || "—"}</p>
              </div>
              <div>
                <span className="type-mono" style={{ color: "var(--muted)" }}>
                  SUBMITTED
                </span>
                <p className="type-mono tabular">
                  {new Date(selected.createdAt).toLocaleString()}
                </p>
              </div>
            </div>

            <div>
              <span className="type-mono" style={{ color: "var(--muted)" }}>
                MESSAGE
              </span>
              <p
                className="type-body"
                style={{
                  marginTop: "6px",
                  whiteSpace: "pre-wrap",
                  padding: "14px",
                  border: "1px solid var(--border)",
                  backgroundColor: "var(--bg)",
                }}
              >
                {selected.message}
              </p>
            </div>

            <div className="admin-form-grid">
              <div className="form-field">
                <label className="type-mono" style={{ color: "var(--muted)" }}>
                  STATUS
                </label>
                <select
                  value={statusDraft}
                  onChange={(e) => setStatusDraft(e.target.value)}
                  className="form-select"
                >
                  {INQUIRY_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-field">
              <label className="type-mono" style={{ color: "var(--muted)" }}>
                PRIVATE ADMIN NOTES
              </label>
              <textarea
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                placeholder="Internal notes (not visible to client)..."
                className="form-textarea"
                style={{ minHeight: "88px" }}
              />
            </div>

            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSaveDetails()}
                className="form-submit type-mono-bold"
              >
                {saving ? "SAVING..." : "SAVE CHANGES"}
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSaveDetails("Archived")}
                className="form-secondary type-mono-bold"
              >
                ARCHIVE
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => setDeleteTarget(selected)}
                className="type-mono-bold admin-action-danger"
                style={{ padding: "12px 6px" }}
              >
                DELETE
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="admin-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm delete inquiry"
        >
          <div className="admin-modal">
            <p className="type-mono-bold">[ CONFIRM DELETE ]</p>
            <p className="type-body type-body-muted">
              Permanently delete the inquiry from{" "}
              <strong style={{ color: "var(--fg)" }}>{deleteTarget.name}</strong>?
            </p>
            <div style={{ display: "flex", gap: "12px", marginTop: "8px" }}>
              <button
                type="button"
                disabled={saving}
                onClick={confirmDelete}
                className="form-submit type-mono-bold"
              >
                {saving ? "DELETING..." : "DELETE INQUIRY"}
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
