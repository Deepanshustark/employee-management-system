import express from "express";
import { login, logout, getMe } from "../controllers/auth.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

// Employee accounts are created by an Admin with POST /api/employees.
// Public self-registration is intentionally disabled to avoid orphan User records.
router.post("/login", login);
router.post("/logout", logout);
router.get("/getMe", protect, getMe);

export default router;
