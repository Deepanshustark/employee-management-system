
import express from "express";

import {
  createDepartment,
  getAllDepartments,
  getDepartmentById,
  updateDepartment,
  deleteDepartment,
} from "../controllers/department.controller.js";

import {
  protect,
  isAdmin,
} from "../middleware/auth.middleware.js";

const router = express.Router();

// Get all departments
router.get("/", protect, getAllDepartments);

// Get department by ID
router.get("/:id", protect, getDepartmentById);

// Create department (Admin only)
router.post("/", protect, isAdmin, createDepartment);

// Update department (Admin only)
router.put("/:id", protect, isAdmin, updateDepartment);

// Delete department (Admin only)
router.delete("/:id", protect, isAdmin, deleteDepartment);

export default router;
