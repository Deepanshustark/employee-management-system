
import express from "express";

import {
  createEmployee,
  getAllEmployees,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
    getMyProfile
} from "../controllers/employee.controller.js";

import {
  protect,
  isAdmin,
  isEmployee
} from "../middleware/auth.middleware.js";

const router = express.Router();

// Create employee (Admin only)
router.post("/", protect, isAdmin, createEmployee);

// get all employees
router.get("/",protect, isAdmin, getAllEmployees);

// get my profile
router.get("/profile", protect,isEmployee, getMyProfile);

//get employee by thier id
router.get("/:id", protect, isAdmin, getEmployeeById);

// update employee
router.put("/:id", protect, isAdmin, updateEmployee);

// delete employee
router.delete("/:id", protect, isAdmin, deleteEmployee);

export default router;
