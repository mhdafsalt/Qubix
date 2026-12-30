import { Router } from "express";
import {
  getFeaturedProjects,
  getProjectBySlug,
  getPublishedProjects,
} from "../controllers/projectController.js";

const router = Router();

router.get("/", getPublishedProjects);
router.get("/featured", getFeaturedProjects);
router.get("/:slug", getProjectBySlug);

export default router;
