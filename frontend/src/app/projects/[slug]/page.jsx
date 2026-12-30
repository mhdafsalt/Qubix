"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { BracketLink } from "@/components/BracketLink";
import { CornerMark } from "@/components/CornerMark";
import { ProjectLightbox } from "@/components/ProjectLightbox";
import { SITE } from "@/data/qubix";
import { publicApi } from "@/lib/api";

export default function ProjectDetailPage() {
  const params = useParams();
  const slug = Array.isArray(params?.slug) ? params.slug[0] : params?.slug;

  const [project, setProject] = useState(null);
  const [navigation, setNavigation] = useState({ prev: null, next: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);

  async function load() {
    if (!slug) return;
    setLoading(true);
    setError("");
    setNotFound(false);
    try {
      const data = await publicApi.getProjectBySlug(slug);
      setProject(data.project);
      setNavigation(data.navigation || { prev: null, next: null });
    } catch (err) {
      if (err.status === 404) {
        setNotFound(true);
      } else {
        setError(err.message || "Unable to load project details.");
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [slug]);

  if (loading) {
    return (
      <div className="container-inner subpage-top">
        <div className="state-box" aria-busy="true">
          <p className="type-mono-bold">[ LOADING PROJECT ]</p>
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="container-inner subpage-top">
        <div className="state-box">
          <p className="type-mono-bold">[ PROJECT NOT FOUND ]</p>
          <p className="type-body type-body-muted">Project not found.</p>
          <BracketLink href="/projects" variant="underline">
            ← BACK TO PROJECTS
          </BracketLink>
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="container-inner subpage-top">
        <div className="state-box">
          <p className="type-mono-bold">[ UNABLE TO LOAD PROJECT ]</p>
          <p className="type-body type-body-muted">{error}</p>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={load}
              className="form-secondary type-mono-bold"
            >
              RETRY
            </button>
            <BracketLink href="/projects" variant="underline">
              ← ALL PROJECTS
            </BracketLink>
          </div>
        </div>
      </div>
    );
  }

  const gallery = [];
  if (project.coverImage) {
    gallery.push({
      src: project.coverImage,
      alt: `${project.title} cover`,
      caption: `${project.title} — Cover`,
      viewport: "Cover",
    });
  }
  for (const [i, url] of (project.galleryImages || []).entries()) {
    if (url === project.coverImage) continue;
    gallery.push({
      src: url,
      alt: `${project.title} visual ${i + 1}`,
      caption: `${project.title} — Screen ${String(i + 1).padStart(2, "0")}`,
      viewport: "Preview",
    });
  }

  return (
    <article className="container-inner detail-page">
      <div className="detail-topbar">
        <BracketLink href="/projects" variant="underline">
          ← ALL PROJECTS
        </BracketLink>
        {project.featured && (
          <span className="type-mono detail-featured-badge">
            [ FEATURED PROJECT ]
          </span>
        )}
      </div>

      <header className="detail-hero">
        <div className="detail-hero-inner">
          <span className="type-mono detail-hero-category">
            [ {project.category} ]
          </span>
          <h1 className="type-display detail-hero-title">{project.title}</h1>
          <p className="type-body type-body-muted detail-hero-desc">
            {project.shortDescription}
          </p>

          {(project.liveUrl || project.githubUrl) && (
            <div className="detail-hero-actions">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="form-submit type-mono-bold detail-action-btn"
                >
                  <span>LIVE WEBSITE</span>
                  <span aria-hidden="true">↗</span>
                </a>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="form-secondary type-mono-bold detail-action-btn"
                >
                  <span>GITHUB REPO</span>
                  <span aria-hidden="true">↗</span>
                </a>
              )}
            </div>
          )}
        </div>

        <CornerMark position="tl" />
        <CornerMark position="tr" />
        <CornerMark position="bl" />
        <CornerMark position="br" />
      </header>

      <section className="detail-meta-grid" aria-label="Project metadata">
        <div className="detail-meta-col">
          <span className="type-mono detail-meta-label">CATEGORY</span>
          <span className="type-mono-bold">{project.category}</span>
        </div>

        <div className="detail-meta-col">
          <span className="type-mono detail-meta-label">MY ROLE</span>
          <span className="type-mono-bold">{project.projectRole || "—"}</span>
        </div>

        <div className="detail-meta-col">
          <span className="type-mono detail-meta-label">YEAR</span>
          <span className="type-mono-bold tabular">
            {project.projectYear || "—"}
          </span>
        </div>

        <div className="detail-meta-col">
          <span className="type-mono detail-meta-label">TECHNOLOGIES</span>
          {project.technologies?.length ? (
            <div className="detail-tech-list">
              {project.technologies.map((tech) => (
                <span key={tech} className="type-mono detail-tech-tag">
                  {tech}
                </span>
              ))}
            </div>
          ) : (
            <span className="type-mono-bold">—</span>
          )}
        </div>
      </section>

      {project.fullDescription && (
        <section className="detail-narrative" aria-label="Project overview">
          <div className="detail-narrative-lead">
            <h2 className="type-mono-bold">[ OVERVIEW ]</h2>
          </div>
          <div className="detail-narrative-body">
            {project.fullDescription.split(/\n{2,}/).map((para, i) => (
              <p key={i} className="type-body detail-prose">
                {para}
              </p>
            ))}
          </div>
        </section>
      )}

      {gallery.length > 0 && (
        <section className="detail-visuals-section" aria-label="Project Visuals">
          <div className="detail-section-header">
            <h2 className="type-mono-bold">[ PROJECT VISUALS ]</h2>
            <span className="type-mono" style={{ color: "var(--muted)" }}>
              {String(gallery.length).padStart(2, "0")}{" "}
              {gallery.length === 1 ? "IMAGE" : "IMAGES"} · CLICK TO EXPAND
            </span>
          </div>
          <ProjectLightbox images={gallery} />
        </section>
      )}

      <section className="detail-cta-band" aria-label="Start a project">
        <div className="detail-cta-copy">
          <p className="type-mono-bold">{SITE.contactHeading}</p>
          <p className="type-body type-body-muted">
            Interested in a similar website, interface, or custom web
            application? Let&apos;s discuss your project.
          </p>
        </div>
        <BracketLink href="/#contact" variant="underline">
          [ START A PROJECT → ]
        </BracketLink>
      </section>

      {(navigation.prev || navigation.next) && (
        <nav aria-label="Adjacent projects" className="detail-nav">
          {navigation.prev ? (
            <Link
              href={`/projects/${navigation.prev.slug}`}
              className="detail-nav-link"
            >
              <span className="type-mono detail-meta-label">
                ← PREVIOUS PROJECT
              </span>
              <span className="detail-nav-title">{navigation.prev.title}</span>
            </Link>
          ) : (
            <span />
          )}

          {navigation.next && (
            <Link
              href={`/projects/${navigation.next.slug}`}
              className="detail-nav-link detail-nav-link--next"
            >
              <span className="type-mono detail-meta-label">
                NEXT PROJECT →
              </span>
              <span className="detail-nav-title">{navigation.next.title}</span>
            </Link>
          )}
        </nav>
      )}
    </article>
  );
}
