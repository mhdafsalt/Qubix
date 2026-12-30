import { Router } from "express";
import { login, logout, me } from "../controllers/authController.js";
import { requireAuth } from "../middleware/auth.js";
import { loginLimiter } from "../middleware/rateLimiter.js";
import { loginRules } from "../validators/authValidator.js";

const router = Router();

router.post("/login", loginLimiter, loginRules, login);
router.post("/logout", logout);
router.get("/me", requireAuth, me);

export default router;
