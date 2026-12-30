import { Router } from "express";
import { submitInquiry } from "../controllers/inquiryController.js";
import { contactLimiter } from "../middleware/rateLimiter.js";
import { createInquiryRules } from "../validators/inquiryValidator.js";

const router = Router();

router.post("/", contactLimiter, createInquiryRules, submitInquiry);

export default router;
