
import Department from "../models/department.model.js";
import Employee from "../models/employee.model.js";

// 1. Create Department (Admin only)
export const createDepartment = async (req, res, next) => {
  try {
    const { name, description } = req.body;

    if (!name || name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: "Department name must contain at least 2 characters",
      });
    }

    const existingDepartment = await Department.findOne({
      name: { $regex: `^${name.trim()}$`, $options: "i" },
    });

    if (existingDepartment) {
      return res.status(409).json({
        success: false,
        message: "Department already exists",
      });
    }

    const department = await Department.create({
      name: name.trim(),
      description,
    });

    res.status(201).json({
      success: true,
      message: "Department created successfully",
      department,
    });
  } catch (error) {
    next(error);
  }
};

// 2. Get All Departments (Logged-in users)
export const getAllDepartments = async (req, res, next) => {
  try {
    const departments = await Department.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: departments.length,
      departments,
    });
  } catch (error) {
    next(error);
  }
};

// 3. Get Single Department
export const getDepartmentById = async (req, res, next) => {
  try {
    const department = await Department.findById(req.params.id);

    if (!department) {
      return res.status(404).json({
        success: false,
        message: "Department not found",
      });
    }

    res.status(200).json({
      success: true,
      department,
    });
  } catch (error) {
    next(error);
  }
};

// 4. Update Department (Admin only)
export const updateDepartment = async (req, res, next) => {
  try {
    const { name, description, isActive } = req.body;

    const department = await Department.findById(req.params.id);

    if (!department) {
      return res.status(404).json({
        success: false,
        message: "Department not found",
      });
    }

    if (name !== undefined) {
      if (typeof name !== "string" || name.trim().length < 2) {
        return res.status(400).json({
          success: false,
          message: "Department name must contain at least 2 characters",
        });
      }

      const duplicate = await Department.findOne({
        _id: { $ne: department._id },
        name: { $regex: `^${name.trim()}$`, $options: "i" },
      });

      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: "Another department already uses this name",
        });
      }

      department.name = name.trim();
    }

    if (description !== undefined) {
      department.description = description;
    }

    if (isActive !== undefined) {
      if (typeof isActive !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "Department status must be a boolean",
        });
      }
      department.isActive = isActive;
    }

    await department.save();

    res.status(200).json({
      success: true,
      message: "Department updated successfully",
      department,
    });
  } catch (error) {
    next(error);
  }
};

// 5. Delete Department (Admin only)
export const deleteDepartment = async (req, res, next) => {
  try {
    const department = await Department.findById(req.params.id);

    if (!department) {
      return res.status(404).json({
        success: false,
        message: "Department not found",
      });
    }

    const assignedEmployees = await Employee.exists({
      department: department._id,
      isDeleted: false,
    });

    if (assignedEmployees) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete department while employees are assigned to it",
      });
    }

    await department.deleteOne();

    res.status(200).json({
      success: true,
      message: "Department deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
