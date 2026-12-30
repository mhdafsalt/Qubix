import React from "react";
import Link from "next/link";

export function WorksGrid({ projects }) {
  return (
    <div className="works-grid">
      {projects.map((project, idx) => (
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
              <h3 className="type-mono-bold works-card-title">
                {project.title}
              </h3>
              <span className="type-mono works-card-meta">
                [ {project.category} ]
              </span>
            </div>
          </article>
        </Link>
      ))}
    </div>
  );
}
