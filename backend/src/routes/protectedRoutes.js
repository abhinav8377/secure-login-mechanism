import express from "express";
import requireAuth from "../middleware/authMiddleware.js";
import * as controller from "../controllers/authController.js";

const router = express.Router();

router.get("/dashboard", requireAuth, controller.dashboard);

export default router;
