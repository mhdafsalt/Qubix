"use client";

import React, { useEffect, useState } from "react";
import { WorksGrid } from "@/components/WorksGrid";
import { publicApi } from "@/lib/api";

export function DynamicWorksShowcase({ featuredOnly = false }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const data = featuredOnly
        ? await publicApi.getFeaturedProjects()
        : await publicApi.getProjects();
      setProjects(data.projects || []);
    } catch (err) {
      setError(err.message || "Failed to load projects.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [featuredOnly]);

  if (loading) {
    return (
      <div className="works-grid" aria-busy="true" aria-label="Loading projects">
        {[0, 1, 2, 3].map((n) => (
          <div key={n} className="skeleton-card">
            <div className="skeleton-box" style={{ aspectRatio: "4 / 5" }} />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-box">
        <p className="type-mono-bold">[ UNABLE TO LOAD PROJECTS ]</p>
        <p className="type-body type-body-muted">{error}</p>
        <button type="button" onClick={load} className="form-secondary type-mono-bold">
          RETRY
        </button>
      </div>
    );
  }

  if (!projects.length) {
    return (
      <div className="state-box">
        <p className="type-mono-bold">[ NO PROJECTS AVAILABLE YET ]</p>
        <p className="type-body type-body-muted">
          No projects available yet.
        </p>
      </div>
    );
  }

  return <WorksGrid projects={projects} />;
}
