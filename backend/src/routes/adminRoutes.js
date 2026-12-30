import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { imageUpload } from "../middleware/upload.js";
import {
  adminCreateProject,
  adminDeleteProject,
  adminGetProjectById,
  adminListProjects,
  adminToggleProjectFeatured,
  adminToggleProjectStatus,
  adminUpdateProject,
} from "../controllers/projectController.js";
import {
  adminDeleteInquiry,
  adminGetInquiryById,
  adminListInquiries,
  adminUpdateInquiry,
} from "../controllers/inquiryController.js";
import {
  uploadMultipleImages,
  uploadSingleImage,
} from "../controllers/uploadController.js";
import {
  projectRules,
  toggleFeaturedRules,
  toggleStatusRules,
} from "../validators/projectValidator.js";
import { updateInquiryRules } from "../validators/inquiryValidator.js";

const router = Router();

// Every admin route requires a valid HTTP-only session cookie
router.use(requireAuth);

// Admin Projects CRUD
router.get("/projects", adminListProjects);
router.get("/projects/:id", adminGetProjectById);
router.post("/projects", projectRules, adminCreateProject);
router.put("/projects/:id", projectRules, adminUpdateProject);
router.delete("/projects/:id", adminDeleteProject);
router.patch("/projects/:id/status", toggleStatusRules, adminToggleProjectStatus);
router.patch(
  "/projects/:id/featured",
  toggleFeaturedRules,
  adminToggleProjectFeatured
);

// Admin Image Uploads
router.post("/upload/cover", imageUpload.single("image"), uploadSingleImage);
router.post(
  "/upload/gallery",
  imageUpload.array("images", 10),
  uploadMultipleImages
);

// Admin Inquiries Management
router.get("/inquiries", adminListInquiries);
router.get("/inquiries/:id", adminGetInquiryById);
router.patch("/inquiries/:id", updateInquiryRules, adminUpdateInquiry);
router.delete("/inquiries/:id", adminDeleteInquiry);

export default router;
