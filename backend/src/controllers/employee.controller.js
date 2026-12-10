import mongoose from "mongoose";

import User from "../models/user.model.js";
import Employee from "../models/employee.model.js";
import Department from "../models/department.model.js";
import { generateEmployeeId } from "../utils/generateEmployeeId.js";

export const createEmployee = async (req, res, next) => {
  const session = await mongoose.startSession();
  try {
    const {
      name,
      email,
      password,
      department,
      designation,
      phone,
      address,
      dateOfBirth,
      joiningDate,
      employmentType,
      salary,
    } = req.body;

    if (
      !name ||
      !email ||
      !password ||
      !department ||
      !designation ||
      !phone ||
      salary === undefined ||
      salary === null ||
      salary === ""
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required employee details",
      });
    }

    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters",
      });
    }
    if (!mongoose.Types.ObjectId.isValid(department)) {
      return res.status(400).json({
        success: false,
        message: "Invalid department ID",
      });
    }

    const departmentExists = await Department.findOne({
      _id: department,
      isActive: true,
    });

    if (!departmentExists) {
      return res.status(404).json({
        success: false,
        message: "Department not found or inactive",
      });
    }
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      !name.trim() ||
      !email.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid name and email",
      });
    }
    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered",
      });
    }

    if (!Number.isFinite(Number(salary)) || Number(salary) < 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid salary",
      });
    }

    let createdEmployee;

    await session.withTransaction(async () => {
      // Step 1: Create User account
      const [user] = await User.create(
        [
          {
            name: name.trim(),
            email: normalizedEmail,
            password,
            role: "Employee",
          },
        ],
        { session },
      );

      // Step 2: Generate a sequential ID and create the employee profile.
      const employeeId = await generateEmployeeId(session);

      const [employee] = await Employee.create(
        [
          {
            employeeId,
            user: user._id,
            department,
            designation,
            phone,
            address,
            dateOfBirth,
            joiningDate,
            employmentType,
            salary: Number(salary),
          },
        ],
        { session },
      );

      createdEmployee = employee;
    });

    const employeeDetails = await Employee.findById(createdEmployee._id)
      .populate("user", "name email role")
      .populate("department", "name description");
    return res.status(201).json({
      success: true,
      message: "Employee created successfully",
      employee: employeeDetails,
    });
  } catch (error) {
    next(error);
  } finally {
    await session.endSession();
  }
};

export const getAllEmployees = async (req, res, next) => {
  try {
    const {
      search,
      department,
      employmentType,
      sortBy = "createdAt",
      order = "desc",
      page = 1,
      limit = 10,
    } = req.query;

    // 1. Validate sorting parameters
    const allowedSortFields = ["createdAt", "joiningDate", "name"];

    if (!allowedSortFields.includes(sortBy)) {
      return res.status(400).json({
        success: false,
        message: "Invalid sort field",
      });
    }

    if (!["asc", "desc"].includes(order)) {
      return res.status(400).json({
        success: false,
        message: "Invalid sort order",
      });
    }

    const sortOrder = order === "asc" ? 1 : -1;

    // 2. Validate pagination parameters
    const currentPage = Number(page);
    const pageSize = Number(limit);

    if (
      !Number.isInteger(currentPage) ||
      !Number.isInteger(pageSize) ||
      currentPage < 1 ||
      pageSize < 1 ||
      pageSize > 100
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid pagination values. Page must be at least 1 and limit must be between 1 and 100.",
      });
    }

    const skip = (currentPage - 1) * pageSize;

    // 3. Build employee filter
    const filter = {
      isDeleted: false,
    };

    // Department filter
    if (department) {
      if (!mongoose.Types.ObjectId.isValid(department)) {
        return res.status(400).json({
          success: false,
          message: "Invalid department ID",
        });
      }

      filter.department = new mongoose.Types.ObjectId(department);
    }

    // Employment type filter
    if (employmentType) {
      const allowedTypes = ["Full-time", "Part-time", "Contract", "Intern"];

      if (!allowedTypes.includes(employmentType)) {
        return res.status(400).json({
          success: false,
          message: "Invalid employment type",
        });
      }

      filter.employmentType = employmentType;
    }

    // 4. Search employees
    if (typeof search === "string" && search.trim()) {
      const searchTerm = search.trim();
      const escapedSearch = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      const matchingUsers = await User.find({
        $or: [
          { name: { $regex: escapedSearch, $options: "i" } },
          { email: { $regex: escapedSearch, $options: "i" } },
        ],
      }).select("_id");

      const userIds = matchingUsers.map((user) => user._id);

      filter.$or = [
        { employeeId: { $regex: escapedSearch, $options: "i" } },
        { user: { $in: userIds } },
      ];
    }

    // 5. Aggregation pipeline
    const pipeline = [
      {
        $match: filter,
      },

      // Join User collection
      {
        $lookup: {
          from: "users",
          localField: "user",
          foreignField: "_id",
          as: "user",
        },
      },
      {
        $unwind: "$user",
      },

      // Join Department collection
      {
        $lookup: {
          from: "departments",
          localField: "department",
          foreignField: "_id",
          as: "department",
        },
      },
      {
        $unwind: "$department",
      },

      // Sort employees
      {
        $sort:
          sortBy === "name"
            ? { "user.name": sortOrder, _id: 1 }
            : { [sortBy]: sortOrder, _id: 1 },
      },

      // Pagination and total count
      {
        $facet: {
          employees: [
            { $skip: skip },
            { $limit: pageSize },

            // Select required fields
            {
              $project: {
                employeeId: 1,
                user: {
                  _id: 1,
                  name: 1,
                  email: 1,
                  role: 1,
                },
                department: {
                  _id: 1,
                  name: 1,
                  description: 1,
                },
                designation: 1,
                phone: 1,
                address: 1,
                dateOfBirth: 1,
                joiningDate: 1,
                employmentType: 1,
                salary: 1,
                isDeleted: 1,
                createdAt: 1,
                updatedAt: 1,
              },
            },
          ],

          totalCount: [{ $count: "total" }],
        },
      },
    ];

    const result = await Employee.aggregate(pipeline);

    // 6. Extract results
    const employees = result[0].employees;

    const totalEmployees = result[0].totalCount[0]?.total || 0;

    const totalPages = Math.ceil(totalEmployees / pageSize);

    // 7. Send response
    return res.status(200).json({
      success: true,
      count: employees.length,
      totalEmployees,
      currentPage,
      totalPages,
      hasNextPage: currentPage < totalPages,
      hasPrevPage: currentPage > 1,
      employees,
    });
  } catch (error) {
    next(error);
  }
};

export const getEmployeeById = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID",
      });
    }

    const employee = await Employee.findOne({
      _id: id,
      isDeleted: false,
    })
      .populate("user", "name email role isActive")
      .populate("department", "name description");

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    return res.status(200).json({
      success: true,
      employee,
    });
  } catch (error) {
    next(error);
  }
};

export const updateEmployee = async (req, res, next) => {
  const session = await mongoose.startSession();

  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID",
      });
    }

    const employee = await Employee.findOne({
      _id: id,
      isDeleted: false,
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    const {
      name,
      email,
      department,
      designation,
      phone,
      address,
      dateOfBirth,
      joiningDate,
      employmentType,
      salary,
    } = req.body;

    // Validate department if provided
    if (department !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(department)) {
        return res.status(400).json({
          success: false,
          message: "Invalid department ID",
        });
      }

      const departmentExists = await Department.findOne({
        _id: department,
        isActive: true,
      });

      if (!departmentExists) {
        return res.status(404).json({
          success: false,
          message: "Department not found or inactive",
        });
      }
    }

    // Validate email if provided
    if (email !== undefined) {
      if (typeof email !== "string" || !email.trim()) {
        return res.status(400).json({
          success: false,
          message: "Valid email is required",
        });
      }

      const normalizedEmail = email.trim().toLowerCase();

      const existingUser = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: employee.user },
      });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: "Email already exists",
        });
      }
    }

    if (
      salary !== undefined &&
      (!Number.isFinite(Number(salary)) || Number(salary) < 0 || salary === "")
    ) {
      return res.status(400).json({
        success: false,
        message: "Salary must be a valid non-negative number",
      });
    }

    if (
      name !== undefined &&
      (typeof name !== "string" || name.trim().length < 2)
    ) {
      return res.status(400).json({
        success: false,
        message: "Name must contain at least 2 characters",
      });
    }

    const updatedEmployeeId = employee._id;

    await session.withTransaction(async () => {
      const userUpdates = {};

      if (name !== undefined) userUpdates.name = name.trim();
      if (email !== undefined) userUpdates.email = email.trim().toLowerCase();

      if (Object.keys(userUpdates).length > 0) {
        await User.findByIdAndUpdate(employee.user, userUpdates, {
          new: true,
          runValidators: true,
          session,
        });
      }

      const employeeUpdates = {};

      if (department !== undefined) employeeUpdates.department = department;
      if (designation !== undefined) employeeUpdates.designation = designation;
      if (phone !== undefined) employeeUpdates.phone = phone;
      if (address !== undefined) employeeUpdates.address = address;
      if (dateOfBirth !== undefined) employeeUpdates.dateOfBirth = dateOfBirth;
      if (joiningDate !== undefined) employeeUpdates.joiningDate = joiningDate;
      if (employmentType !== undefined)
        employeeUpdates.employmentType = employmentType;
      if (salary !== undefined) employeeUpdates.salary = Number(salary);

      await Employee.findByIdAndUpdate(employee._id, employeeUpdates, {
        new: true,
        runValidators: true,
        session,
      });
    });

    const updatedEmployee = await Employee.findById(updatedEmployeeId)
      .populate("user", "name email role")
      .populate("department", "name description");

    return res.status(200).json({
      success: true,
      message: "Employee updated successfully",
      employee: updatedEmployee,
    });
  } catch (error) {
    next(error);
  } finally {
    await session.endSession();
  }
};

export const deleteEmployee = async (req, res, next) => {
  const session = await mongoose.startSession();

  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID",
      });
    }

    const employee = await Employee.findOne({
      _id: id,
      isDeleted: false,
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    await session.withTransaction(async () => {
      await Employee.findByIdAndUpdate(
        employee._id,
        { isDeleted: true },
        { session },
      );

      await User.findByIdAndUpdate(
        employee.user,
        { isActive: false },
        { session },
      );
    });

    return res.status(200).json({
      success: true,
      message: "Employee deleted successfully",
    });
  } catch (error) {
    next(error);
  } finally {
    await session.endSession();
  }
};

export const getMyProfile = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({
      user: req.user._id,
      isDeleted: false,
    })
      .populate("user", "name email role")
      .populate("department", "name description");

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee profile not found",
      });
    }

    return res.status(200).json({
      success: true,
      employee,
    });
  } catch (error) {
    next(error);
  }
};
