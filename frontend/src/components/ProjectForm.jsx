"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { PROJECT_CATEGORIES } from "@/data/qubix";
import { adminApi } from "@/lib/api";

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const MAX_IMAGE_SIZE_BYTES = 4 * 1024 * 1024; // 4 MB (Vercel serverless safe)
const MAX_BATCH_UPLOAD_BYTES = 3.5 * 1024 * 1024; // Keep multi-file multipart bodies under 4.5 MB
const MAX_GALLERY_BATCH_COUNT = 10;
const ALLOWED_IMAGE_MIME = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
]);

function validateImageFile(file) {
  const name = (file?.name || "").toLowerCase();
  const hasValidExt = /\.(jpe?g|png|webp|gif)$/.test(name);
  const hasValidMime = ALLOWED_IMAGE_MIME.has((file?.type || "").toLowerCase());
  if (!hasValidExt || !hasValidMime) {
    return `${file?.name || "File"}: only JPEG, PNG, WebP, and GIF images are allowed.`;
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return `${file.name}: exceeds 4 MB limit.`;
  }
  return null;
}

function batchFilesForUpload(files) {
  const batches = [];
  let current = [];
  let currentSize = 0;

  for (const file of files) {
    if (
      current.length > 0 &&
      (currentSize + file.size > MAX_BATCH_UPLOAD_BYTES ||
        current.length >= MAX_GALLERY_BATCH_COUNT)
    ) {
      batches.push(current);
      current = [];
      currentSize = 0;
    }
    current.push(file);
    currentSize += file.size;
  }

  if (current.length > 0) {
    batches.push(current);
  }
  return batches;
}

export function ProjectForm({ initialData = null, mode = "create" }) {
  const router = useRouter();
  const isEdit = mode === "edit" && initialData?._id;

  const [title, setTitle] = useState(initialData?.title || "");
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [slugTouched, setSlugTouched] = useState(Boolean(initialData?.slug));
  const [category, setCategory] = useState(
    initialData?.category || PROJECT_CATEGORIES[0]
  );
  const [shortDescription, setShortDescription] = useState(
    initialData?.shortDescription || ""
  );
  const [fullDescription, setFullDescription] = useState(
    initialData?.fullDescription || ""
  );
  const [coverImage, setCoverImage] = useState(initialData?.coverImage || "");
  const [galleryImages, setGalleryImages] = useState(
    initialData?.galleryImages || []
  );
  const [techInput, setTechInput] = useState(
    (initialData?.technologies || []).join(", ")
  );
  const [liveUrl, setLiveUrl] = useState(initialData?.liveUrl || "");
  const [githubUrl, setGithubUrl] = useState(initialData?.githubUrl || "");
  const [projectYear, setProjectYear] = useState(
    initialData?.projectYear || String(new Date().getFullYear())
  );
  const [projectRole, setProjectRole] = useState(
    initialData?.projectRole || ""
  );
  const [featured, setFeatured] = useState(Boolean(initialData?.featured));
  const [published, setPublished] = useState(
    initialData ? Boolean(initialData.published) : true
  );
  const [sortOrder, setSortOrder] = useState(
    initialData?.sortOrder !== undefined ? String(initialData.sortOrder) : "0"
  );

  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [galleryProgress, setGalleryProgress] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isBusy = saving || uploadingCover || uploadingGallery;

  function handleTitleChange(val) {
    setTitle(val);
    if (!slugTouched) {
      setSlug(slugify(val));
    }
  }

  async function handleCoverUpload(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || isBusy) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setUploadingCover(true);
    setError("");
    setSuccess("");
    try {
      const data = await adminApi.uploadCover(file);
      if (!data?.url) {
        throw new Error("Server did not return an image URL.");
      }
      setCoverImage(data.url);
    } catch (err) {
      if (err.status === 401) {
        router.replace("/admin/login");
        return;
      }
      setError(err.message || "Cover image upload failed.");
    } finally {
      setUploadingCover(false);
    }
  }

  async function handleGalleryUpload(e) {
    const selectedFiles = Array.from(e.target.files || []);
    e.target.value = "";
    if (!selectedFiles.length || isBusy) return;

    const errors = [];
    const validFiles = [];
    for (const file of selectedFiles.slice(0, MAX_GALLERY_BATCH_COUNT)) {
      const validationError = validateImageFile(file);
      if (validationError) {
        errors.push(validationError);
      } else {
        validFiles.push(file);
      }
    }

    if (selectedFiles.length > MAX_GALLERY_BATCH_COUNT) {
      errors.push(`Only the first ${MAX_GALLERY_BATCH_COUNT} images were queued.`);
    }

    if (!validFiles.length) {
      setError(errors.join(" "));
      return;
    }

    setUploadingGallery(true);
    setError("");
    setSuccess("");

    try {
      const batches = batchFilesForUpload(validFiles);
      const uploadedUrls = [];
      let completedCount = 0;

      for (const batch of batches) {
        setGalleryProgress(
          `UPLOADING (${completedCount + 1}/${validFiles.length})...`
        );
        try {
          const data = await adminApi.uploadGallery(batch);
          const urls = (data?.files || []).map((f) => f.url).filter(Boolean);
          uploadedUrls.push(...urls);
          if (Array.isArray(data?.warnings) && data.warnings.length > 0) {
            errors.push(...data.warnings);
          }
        } catch (batchErr) {
          if (batchErr.status === 401) {
            router.replace("/admin/login");
            return;
          }
          errors.push(batchErr.message || "One or more gallery images failed to upload.");
        }
        completedCount += batch.length;
      }

      if (uploadedUrls.length > 0) {
        setGalleryImages((prev) => [...prev, ...uploadedUrls]);
      }

      if (errors.length > 0) {
        setError(errors.join(" "));
      }
    } finally {
      setGalleryProgress("");
      setUploadingGallery(false);
    }
  }

  function removeGalleryImage(index) {
    setGalleryImages((prev) => prev.filter((_, i) => i !== index));
  }

  async function submitProject(overridePublished) {
    setSaving(true);
    setError("");
    setSuccess("");

    const technologies = techInput
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    const payload = {
      title: title.trim(),
      slug: slug.trim() || slugify(title),
      category,
      shortDescription: shortDescription.trim(),
      fullDescription: fullDescription.trim(),
      coverImage: coverImage.trim(),
      galleryImages,
      technologies,
      liveUrl: liveUrl.trim(),
      githubUrl: githubUrl.trim(),
      projectYear: projectYear.trim(),
      projectRole: projectRole.trim(),
      featured,
      published:
        typeof overridePublished === "boolean" ? overridePublished : published,
      sortOrder: Number.isFinite(Number(sortOrder)) ? Number(sortOrder) : 0,
    };

    try {
      if (isEdit) {
        await adminApi.updateProject(initialData._id, payload);
        setSuccess("Project updated successfully.");
      } else {
        await adminApi.createProject(payload);
        setSuccess("Project created successfully.");
      }
      router.push("/admin/projects");
      router.refresh();
    } catch (err) {
      if (err.status === 401) {
        router.replace("/admin/login");
        return;
      }
      setError(err.message || "Could not save project.");
    } finally {
      setSaving(false);
    }
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    submitProject();
  }

  return (
    <form onSubmit={handleFormSubmit} className="admin-form">
      {error && (
        <div className="alert-error type-body" role="alert">
          {error}
        </div>
      )}
      {success && (
        <div className="alert-success type-body" role="status">
          {success}
        </div>
      )}

      <div className="admin-form-grid">
        <div className="form-field">
          <label htmlFor="pf-title" className="type-mono" style={{ color: "var(--muted)" }}>
            PROJECT TITLE *
          </label>
          <input
            id="pf-title"
            type="text"
            required
            maxLength={120}
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="Project title"
            className="form-input"
          />
        </div>

        <div className="form-field">
          <label htmlFor="pf-slug" className="type-mono" style={{ color: "var(--muted)" }}>
            SLUG (URL PATH) *
          </label>
          <input
            id="pf-slug"
            type="text"
            required
            maxLength={140}
            value={slug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(slugify(e.target.value));
            }}
            placeholder="project-slug"
            className="form-input"
          />
        </div>

        <div className="form-field">
          <label htmlFor="pf-category" className="type-mono" style={{ color: "var(--muted)" }}>
            CATEGORY *
          </label>
          <select
            id="pf-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="form-select"
          >
            {PROJECT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="pf-year" className="type-mono" style={{ color: "var(--muted)" }}>
            PROJECT YEAR
          </label>
          <input
            id="pf-year"
            type="text"
            maxLength={20}
            value={projectYear}
            onChange={(e) => setProjectYear(e.target.value)}
            placeholder="2026"
            className="form-input"
          />
        </div>

        <div className="form-field">
          <label htmlFor="pf-role" className="type-mono" style={{ color: "var(--muted)" }}>
            MY ROLE
          </label>
          <input
            id="pf-role"
            type="text"
            maxLength={120}
            value={projectRole}
            onChange={(e) => setProjectRole(e.target.value)}
            placeholder="Full-Stack Development & UI/UX Design"
            className="form-input"
          />
        </div>

        <div className="form-field">
          <label htmlFor="pf-sort" className="type-mono" style={{ color: "var(--muted)" }}>
            SORT ORDER (LOWER = FIRST)
          </label>
          <input
            id="pf-sort"
            type="number"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="form-input"
          />
        </div>
      </div>

      <div className="form-field">
        <label htmlFor="pf-short" className="type-mono" style={{ color: "var(--muted)" }}>
          SHORT DESCRIPTION *
        </label>
        <textarea
          id="pf-short"
          required
          maxLength={360}
          value={shortDescription}
          onChange={(e) => setShortDescription(e.target.value)}
          placeholder="Concise summary displayed on project cards and page header..."
          className="form-textarea"
          style={{ minHeight: "76px" }}
        />
      </div>

      <div className="form-field">
        <label htmlFor="pf-full" className="type-mono" style={{ color: "var(--muted)" }}>
          FULL DESCRIPTION / CASE STUDY
        </label>
        <textarea
          id="pf-full"
          maxLength={8000}
          value={fullDescription}
          onChange={(e) => setFullDescription(e.target.value)}
          placeholder="Detailed project overview, challenges, design decisions, and implementation details..."
          className="form-textarea"
          style={{ minHeight: "140px" }}
        />
      </div>

      <div className="form-field">
        <label htmlFor="pf-tech" className="type-mono" style={{ color: "var(--muted)" }}>
          TECHNOLOGIES USED (COMMA-SEPARATED)
        </label>
        <input
          id="pf-tech"
          type="text"
          value={techInput}
          onChange={(e) => setTechInput(e.target.value)}
          placeholder="Next.js, React, Node.js, MongoDB"
          className="form-input"
        />
      </div>

      <div className="admin-form-grid">
        <div className="form-field">
          <label htmlFor="pf-live" className="type-mono" style={{ color: "var(--muted)" }}>
            LIVE WEBSITE URL
          </label>
          <input
            id="pf-live"
            type="url"
            value={liveUrl}
            onChange={(e) => setLiveUrl(e.target.value)}
            placeholder="https://your-live-site.com"
            className="form-input"
          />
        </div>

        <div className="form-field">
          <label htmlFor="pf-github" className="type-mono" style={{ color: "var(--muted)" }}>
            GITHUB REPOSITORY URL
          </label>
          <input
            id="pf-github"
            type="url"
            value={githubUrl}
            onChange={(e) => setGithubUrl(e.target.value)}
            placeholder="https://github.com/your-username/your-repo"
            className="form-input"
          />
        </div>
      </div>

      {/* Cover Image Upload */}
      <div className="admin-upload-block">
        <div className="admin-upload-header">
          <span className="type-mono-bold">[ COVER IMAGE ]</span>
          <label
            className="form-secondary type-mono-bold admin-file-label"
            style={isBusy ? { opacity: 0.6, pointerEvents: "none" } : undefined}
          >
            {uploadingCover ? "UPLOADING..." : coverImage ? "REPLACE IMAGE" : "UPLOAD IMAGE"}
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.gif,image/jpeg,image/png,image/webp,image/gif"
              onChange={handleCoverUpload}
              disabled={isBusy}
              style={{ display: "none" }}
            />
          </label>
        </div>

        <p className="type-mono" style={{ color: "var(--muted)", fontSize: "10px" }}>
          JPEG, PNG, WebP, or GIF · Max 4 MB
        </p>

        {coverImage && (
          <div className="admin-cover-preview">
            <img src={coverImage} alt="Cover preview" />
            <button
              type="button"
              onClick={() => setCoverImage("")}
              className="type-mono-bold admin-remove-btn"
            >
              [ REMOVE ]
            </button>
          </div>
        )}
      </div>

      {/* Gallery Images Upload */}
      <div className="admin-upload-block">
        <div className="admin-upload-header">
          <span className="type-mono-bold">[ GALLERY IMAGES ]</span>
          <label
            className="form-secondary type-mono-bold admin-file-label"
            style={isBusy ? { opacity: 0.6, pointerEvents: "none" } : undefined}
          >
            {uploadingGallery ? galleryProgress || "UPLOADING..." : "ADD IMAGES"}
            <input
              type="file"
              multiple
              accept=".jpg,.jpeg,.png,.webp,.gif,image/jpeg,image/png,image/webp,image/gif"
              onChange={handleGalleryUpload}
              disabled={isBusy}
              style={{ display: "none" }}
            />
          </label>
        </div>

        <p className="type-mono" style={{ color: "var(--muted)", fontSize: "10px" }}>
          JPEG, PNG, WebP, or GIF · Max 4 MB each · Up to 10 images
        </p>

        {galleryImages.length > 0 && (
          <div className="admin-gallery-grid">
            {galleryImages.map((url, idx) => (
              <div key={`${url}-${idx}`} className="admin-gallery-item">
                <img src={url} alt={`Gallery ${idx + 1}`} />
                <button
                  type="button"
                  onClick={() => removeGalleryImage(idx)}
                  className="type-mono admin-remove-btn"
                >
                  REMOVE
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Toggles */}
      <div className="admin-toggle-row">
        <label className="admin-checkbox">
          <input
            type="checkbox"
            checked={published}
            onChange={(e) => setPublished(e.target.checked)}
          />
          <span className="type-mono-bold">PUBLISHED (VISIBLE PUBLICLY)</span>
        </label>

        <label className="admin-checkbox">
          <input
            type="checkbox"
            checked={featured}
            onChange={(e) => setFeatured(e.target.checked)}
          />
          <span className="type-mono-bold">FEATURED PROJECT</span>
        </label>
      </div>

      {/* Actions */}
      <div className="admin-form-actions">
        <button
          type="submit"
          disabled={saving || uploadingCover || uploadingGallery}
          className="form-submit type-mono-bold"
        >
          {saving ? "SAVING..." : isEdit ? "UPDATE PROJECT" : "SAVE PROJECT"}
        </button>

        {!isEdit && (
          <button
            type="button"
            disabled={saving || uploadingCover || uploadingGallery}
            onClick={() => submitProject(false)}
            className="form-secondary type-mono-bold"
          >
            SAVE AS DRAFT
          </button>
        )}

        <button
          type="button"
          onClick={() => router.push("/admin/projects")}
          className="type-mono-bold admin-nav-link"
        >
          CANCEL
        </button>
      </div>
    </form>
  );
}
