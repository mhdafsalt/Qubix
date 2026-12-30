import { body } from "express-validator";
import { PROJECT_CATEGORIES } from "../models/Project.js";

function isSafeUrl(value) {
  if (!value) return true;
  if (value.startsWith("/")) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export const projectRules = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Project title is required.")
    .isLength({ max: 120 })
    .withMessage("Title must be 120 characters or fewer."),
  body("slug")
    .optional({ checkFalsy: true })
    .trim()
    .toLowerCase()
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .withMessage("Slug must use lowercase letters, numbers, and hyphens only.")
    .isLength({ max: 140 }),
  body("category")
    .isIn(PROJECT_CATEGORIES)
    .withMessage("Select a valid project category."),
  body("shortDescription")
    .trim()
    .notEmpty()
    .withMessage("Short description is required.")
    .isLength({ max: 360 })
    .withMessage("Short description must be 360 characters or fewer."),
  body("fullDescription")
    .optional()
    .isString()
    .isLength({ max: 8000 }),
  body("coverImage")
    .optional()
    .isString()
    .custom(isSafeUrl)
    .withMessage("Cover image must be a valid HTTP(S) URL or upload path."),
  body("galleryImages")
    .optional()
    .isArray()
    .withMessage("Gallery images must be an array."),
  body("galleryImages.*")
    .optional()
    .isString()
    .custom(isSafeUrl)
    .withMessage("Each gallery image must be a valid URL or upload path."),
  body("technologies")
    .optional()
    .isArray()
    .withMessage("Technologies must be an array."),
  body("technologies.*")
    .optional()
    .isString()
    .trim()
    .isLength({ max: 60 }),
  body("liveUrl")
    .optional({ checkFalsy: true })
    .trim()
    .custom(isSafeUrl)
    .withMessage("Live URL must start with http:// or https://."),
  body("githubUrl")
    .optional({ checkFalsy: true })
    .trim()
    .custom(isSafeUrl)
    .withMessage("GitHub URL must start with http:// or https://."),
  body("projectYear")
    .optional()
    .trim()
    .isLength({ max: 20 }),
  body("projectRole")
    .optional()
    .trim()
    .isLength({ max: 120 }),
  body("featured").optional().isBoolean(),
  body("published").optional().isBoolean(),
  body("sortOrder").optional().isInt({ min: -9999, max: 9999 }),
];

export const toggleStatusRules = [
  body("published").isBoolean().withMessage("published must be a boolean."),
];

export const toggleFeaturedRules = [
  body("featured").isBoolean().withMessage("featured must be a boolean."),
];
