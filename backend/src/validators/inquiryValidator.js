import { body } from "express-validator";
import { INQUIRY_STATUSES } from "../models/Inquiry.js";

export const createInquiryRules = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required.")
    .isLength({ max: 120 })
    .withMessage("Name must be 120 characters or fewer."),
  body("email")
    .trim()
    .isEmail()
    .withMessage("Please provide a valid email address.")
    .normalizeEmail(),
  body("businessName")
    .optional()
    .trim()
    .isLength({ max: 160 }),
  body("projectType")
    .trim()
    .notEmpty()
    .withMessage("Project type is required.")
    .isLength({ max: 100 }),
  body("budget")
    .optional()
    .trim()
    .isLength({ max: 100 }),
  body("message")
    .trim()
    .notEmpty()
    .withMessage("Project details are required.")
    .isLength({ max: 4000 })
    .withMessage("Project details must be 4000 characters or fewer."),
];

export const updateInquiryRules = [
  body("status")
    .optional()
    .isIn(INQUIRY_STATUSES)
    .withMessage("Invalid inquiry status."),
  body("notes")
    .optional()
    .isString()
    .isLength({ max: 4000 })
    .withMessage("Notes must be 4000 characters or fewer."),
];
