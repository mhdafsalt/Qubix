import { validationResult } from "express-validator";
import { Project } from "../models/Project.js";
import { safelyDeleteUnreferencedUploads } from "../utils/fileCleanup.js";

function toSlug(input) {
  return String(input || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function buildProjectPayload(body) {
  const slug = body.slug ? toSlug(body.slug) : toSlug(body.title);
  return {
    title: body.title.trim(),
    slug,
    category: body.category,
    shortDescription: body.shortDescription.trim(),
    fullDescription: (body.fullDescription || "").trim(),
    coverImage: (body.coverImage || "").trim(),
    galleryImages: Array.isArray(body.galleryImages)
      ? body.galleryImages.map((u) => String(u).trim()).filter(Boolean)
      : [],
    technologies: Array.isArray(body.technologies)
      ? body.technologies.map((t) => String(t).trim()).filter(Boolean)
      : [],
    liveUrl: (body.liveUrl || "").trim(),
    githubUrl: (body.githubUrl || "").trim(),
    projectYear: (body.projectYear || String(new Date().getFullYear())).trim(),
    projectRole: (body.projectRole || "").trim(),
    featured: Boolean(body.featured),
    published: Boolean(body.published),
    sortOrder: Number.isFinite(Number(body.sortOrder))
      ? Number(body.sortOrder)
      : 0,
  };
}

// Public: GET /api/projects
export async function getPublishedProjects(req, res, next) {
  try {
    const filter = { published: true };
    if (req.query.category && req.query.category !== "ALL") {
      filter.category = String(req.query.category);
    }

    const projects = await Project.find(filter)
      .sort({ sortOrder: 1, createdAt: -1 })
      .lean();

    return res.json({ projects });
  } catch (err) {
    return next(err);
  }
}

// Public: GET /api/projects/featured
export async function getFeaturedProjects(_req, res, next) {
  try {
    const projects = await Project.find({ published: true, featured: true })
      .sort({ sortOrder: 1, createdAt: -1 })
      .lean();

    return res.json({ projects });
  } catch (err) {
    return next(err);
  }
}

// Public: GET /api/projects/:slug
export async function getProjectBySlug(req, res, next) {
  try {
    const project = await Project.findOne({
      slug: String(req.params.slug).toLowerCase(),
      published: true,
    }).lean();

    if (!project) {
      return res.status(404).json({ message: "Project not found." });
    }

    const ordered = await Project.find({ published: true })
      .sort({ sortOrder: 1, createdAt: -1 })
      .select("title slug")
      .lean();

    const idx = ordered.findIndex((p) => p.slug === project.slug);
    const prev =
      ordered.length > 1
        ? ordered[(idx - 1 + ordered.length) % ordered.length]
        : null;
    const nextProject =
      ordered.length > 1 ? ordered[(idx + 1) % ordered.length] : null;

    return res.json({
      project,
      navigation: { prev, next: nextProject },
    });
  } catch (err) {
    return next(err);
  }
}

// Admin: GET /api/admin/projects
export async function adminListProjects(_req, res, next) {
  try {
    const projects = await Project.find({})
      .sort({ sortOrder: 1, updatedAt: -1 })
      .lean();

    const summary = {
      total: projects.length,
      published: projects.filter((p) => p.published).length,
      drafts: projects.filter((p) => !p.published).length,
      featured: projects.filter((p) => p.featured).length,
    };

    return res.json({ projects, summary });
  } catch (err) {
    return next(err);
  }
}

// Admin: GET /api/admin/projects/:id
export async function adminGetProjectById(req, res, next) {
  try {
    const project = await Project.findById(req.params.id).lean();
    if (!project) {
      return res.status(404).json({ message: "Project not found." });
    }
    return res.json({ project });
  } catch (err) {
    return next(err);
  }
}

// Admin: POST /api/admin/projects
export async function adminCreateProject(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: errors.array()[0].msg,
        errors: errors.array(),
      });
    }

    const payload = buildProjectPayload(req.body);
    if (!payload.slug) {
      return res.status(400).json({ message: "A valid slug could not be generated." });
    }

    const project = await Project.create(payload);
    return res.status(201).json({ project });
  } catch (err) {
    return next(err);
  }
}

// Admin: PUT /api/admin/projects/:id
export async function adminUpdateProject(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: errors.array()[0].msg,
        errors: errors.array(),
      });
    }

    const existing = await Project.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: "Project not found." });
    }

    const payload = buildProjectPayload(req.body);
    const oldImages = [existing.coverImage, ...(existing.galleryImages || [])];
    const newImagesSet = new Set([payload.coverImage, ...(payload.galleryImages || [])]);
    const removedImages = oldImages.filter((img) => img && !newImagesSet.has(img));

    Object.assign(existing, payload);
    await existing.save();

    if (removedImages.length > 0) {
      await safelyDeleteUnreferencedUploads(removedImages, existing._id).catch(
        (cleanupErr) => {
          console.warn("[Project Update] Image cleanup warning:", cleanupErr.message);
        }
      );
    }

    return res.json({ project: existing });
  } catch (err) {
    return next(err);
  }
}

// Admin: DELETE /api/admin/projects/:id
export async function adminDeleteProject(req, res, next) {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) {
      return res.status(404).json({ message: "Project not found." });
    }

    const imagesToCheck = [project.coverImage, ...(project.galleryImages || [])];
    await safelyDeleteUnreferencedUploads(imagesToCheck, project._id).catch(
      (cleanupErr) => {
        console.warn("[Project Delete] Image cleanup warning:", cleanupErr.message);
      }
    );

    return res.json({ message: "Project deleted successfully." });
  } catch (err) {
    return next(err);
  }
}

// Admin: PATCH /api/admin/projects/:id/status
export async function adminToggleProjectStatus(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const project = await Project.findByIdAndUpdate(
      req.params.id,
      { published: Boolean(req.body.published) },
      { new: true }
    );

    if (!project) {
      return res.status(404).json({ message: "Project not found." });
    }

    return res.json({ project });
  } catch (err) {
    return next(err);
  }
}

// Admin: PATCH /api/admin/projects/:id/featured
export async function adminToggleProjectFeatured(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const project = await Project.findByIdAndUpdate(
      req.params.id,
      { featured: Boolean(req.body.featured) },
      { new: true }
    );

    if (!project) {
      return res.status(404).json({ message: "Project not found." });
    }

    return res.json({ project });
  } catch (err) {
    return next(err);
  }
}
