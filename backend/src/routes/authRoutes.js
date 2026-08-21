import express from "express";
import * as controller from "../controllers/authController.js";
import { loginLimiter } from "../middleware/rateLimiter.js";
import lockout from "../middleware/lockout.js";

const router = express.Router();

// Public routes
router.post("/register", controller.register);
router.post("/login", loginLimiter, lockout, controller.login);
router.post("/logout", controller.logout);

export default router;
