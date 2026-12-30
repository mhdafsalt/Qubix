"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { PROJECT_CATEGORIES } from "@/data/qubix";
import { publicApi } from "@/lib/api";

const FILTERS = ["ALL", ...PROJECT_CATEGORIES];

export function ProjectsArchive() {
  const [projects, setProjects] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [view, setView] = useState("grid");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const data = await publicApi.getProjects();
      setProjects(data.projects || []);
    } catch (err) {
      setError(err.message || "Failed to load projects.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered =
    filter === "ALL"
      ? projects
      : projects.filter((p) => p.category === filter);

  return (
    <div>
      <div className="filter-bar">
        <div
          className="filter-pills"
          role="tablist"
          aria-label="Filter projects by category"
        >
          {FILTERS.map((option) => {
            const active = filter === option;
            const count =
              option === "ALL"
                ? projects.length
                : projects.filter((p) => p.category === option).length;

            if (option !== "ALL" && count === 0) return null;

            return (
              <button
                key={option}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(option)}
                className={`type-mono-bold filter-btn ${active ? "filter-btn--active" : ""}`.trim()}
                suppressHydrationWarning
              >
                {active ? `[${option}]` : option} (
                {String(count).padStart(2, "0")})
              </button>
            );
          })}
        </div>

        <div className="filter-pills" aria-label="View mode">
          <button
            type="button"
            onClick={() => setView("grid")}
            className={`type-mono-bold filter-btn ${view === "grid" ? "filter-btn--active" : ""}`.trim()}
            suppressHydrationWarning
          >
            {view === "grid" ? "[GRID]" : "GRID"}
          </button>
          <button
            type="button"
            onClick={() => setView("index")}
            className={`type-mono-bold filter-btn ${view === "index" ? "filter-btn--active" : ""}`.trim()}
            suppressHydrationWarning
          >
            {view === "index" ? "[INDEX]" : "INDEX"}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="works-grid archive-works-grid" aria-busy="true">
          {[0, 1, 2, 3].map((n) => (
            <div key={n} className="skeleton-card">
              <div className="skeleton-box" style={{ aspectRatio: "4 / 5" }} />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="state-box" style={{ marginTop: "36px", marginBottom: "48px" }}>
          <p className="type-mono-bold">[ UNABLE TO LOAD PROJECTS ]</p>
          <p className="type-body type-body-muted">{error}</p>
          <button
            type="button"
            onClick={load}
            className="form-secondary type-mono-bold"
          >
            RETRY
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="state-box" style={{ marginTop: "36px", marginBottom: "48px" }}>
          <p className="type-mono-bold">[ NO PROJECTS AVAILABLE YET ]</p>
          <p className="type-body type-body-muted">
            {filter === "ALL"
              ? "No projects available yet."
              : `No projects available in "${filter}".`}
          </p>
        </div>
      ) : view === "grid" ? (
        <div className="works-grid archive-works-grid">
          {filtered.map((project, idx) => (
            <Link
              key={project._id || project.slug}
              href={`/projects/${project.slug}`}
              className="works-item"
            >
              <article className="works-card">
                <div
                  className="works-card-image-wrap"
                  style={{ aspectRatio: "4 / 5" }}
                >
                  {project.coverImage ? (
                    <img
                      src={project.coverImage}
                      alt={project.title}
                      loading={idx < 4 ? "eager" : "lazy"}
                      decoding="async"
                      className="works-card-image"
                    />
                  ) : (
                    <div className="works-card-placeholder type-mono">
                      [ NO IMAGE ]
                    </div>
                  )}
                </div>

                <div className="works-card-caption">
                  <h2 className="type-mono-bold works-card-title">
                    {project.title}
                  </h2>
                  <span className="type-mono works-card-meta">
                    [ {project.category} ]
                  </span>
                </div>
              </article>
            </Link>
          ))}
        </div>
      ) : (
        <div className="index-table">
          <div className="index-row index-row-header type-mono">
            <span>NO.</span>
            <span>PROJECT</span>
            <span className="index-col-hide-sm">CATEGORY</span>
            <span className="index-col-hide-sm">STACK</span>
            <span style={{ textAlign: "right" }}>YEAR</span>
          </div>

          {filtered.map((project, idx) => (
            <Link
              key={project._id || project.slug}
              href={`/projects/${project.slug}`}
              className="index-row"
            >
              <span
                className="type-mono tabular"
                style={{ color: "var(--muted)" }}
              >
                {String(idx + 1).padStart(2, "0")}
              </span>
              <span className="type-body" style={{ fontWeight: 600 }}>
                {project.title}
              </span>
              <span className="type-mono index-col-hide-sm">
                [ {project.category} ]
              </span>
              <span
                className="type-mono index-col-hide-sm"
                style={{ color: "var(--muted)" }}
              >
                {(project.technologies || []).slice(0, 3).join(" / ") || "—"}
              </span>
              <span
                className="type-mono tabular"
                style={{ textAlign: "right" }}
              >
                {project.projectYear || "—"}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
