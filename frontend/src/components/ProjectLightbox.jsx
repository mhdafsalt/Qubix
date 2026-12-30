"use client";

import React, { useEffect, useState } from "react";

export function ProjectLightbox({ images }) {
  const [activeIndex, setActiveIndex] = useState(null);

  useEffect(() => {
    if (activeIndex === null) return;
    function onKeyDown(e) {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % images.length
        );
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + images.length) % images.length
        );
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, images.length]);

  const current = activeIndex !== null ? images[activeIndex] : null;
  const countClass =
    images.length === 1
      ? "masonry-cols-1"
      : images.length === 2
        ? "masonry-cols-2"
        : images.length <= 7
          ? "masonry-cols-3"
          : "masonry-cols-4";

  return (
    <>
      <div className={`masonry-gallery ${countClass}`}>
        {images.map((image, idx) => (
          <figure key={`${image.src}-${idx}`} className="masonry-item">
            <button
              type="button"
              onClick={() => setActiveIndex(idx)}
              className="gallery-trigger"
              aria-label={`Inspect ${image.caption}`}
            >
              <div className="masonry-frame">
                <img
                  src={image.src}
                  alt={image.alt}
                  loading={idx < 4 ? "eager" : "lazy"}
                  decoding="async"
                  className="masonry-img"
                />
              </div>
            </button>
            <figcaption className="masonry-caption type-mono">
              <span className="masonry-caption-text">{image.caption}</span>
              <span className="masonry-caption-tag">[ {image.viewport} ]</span>
            </figcaption>
          </figure>
        ))}
      </div>

      {current && (
        <div
          className="lightbox-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={current.caption}
          onClick={() => setActiveIndex(null)}
        >
          <button
            type="button"
            className="lightbox-close type-mono-bold"
            onClick={() => setActiveIndex(null)}
          >
            [ CLOSE ]
          </button>

          <img
            src={current.src}
            alt={current.alt}
            className="lightbox-image"
            onClick={(e) => e.stopPropagation()}
          />

          <div
            className="lightbox-bar"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="type-mono">
              {current.caption} — [ {current.viewport} ] ·{" "}
              {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(images.length).padStart(2, "0")}
            </span>
            {images.length > 1 && (
              <div style={{ display: "flex", gap: "18px" }}>
                <button
                  type="button"
                  className="type-mono-bold"
                  style={{ color: "#ffffff" }}
                  onClick={() =>
                    setActiveIndex(
                      (activeIndex - 1 + images.length) % images.length
                    )
                  }
                >
                  [ PREV ]
                </button>
                <button
                  type="button"
                  className="type-mono-bold"
                  style={{ color: "#ffffff" }}
                  onClick={() =>
                    setActiveIndex((activeIndex + 1) % images.length)
                  }
                >
                  [ NEXT ]
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
