import "dotenv/config";
import mongoose from "mongoose";

import { connectDB } from "../src/config/db.js";
import Employee from "../src/models/employee.model.js";
import Counter from "../src/models/counter.model.js";

const applyChanges = process.argv.includes("--apply");

const migrateEmployeeIds = async () => {
  try {
    await connectDB();

    const employees = await Employee.find()
      .sort({ createdAt: 1, _id: 1 })
      .select("_id employeeId")
      .lean();

    console.log(`Found ${employees.length} employee records.`);

    if (!applyChanges) {
      console.log("DRY RUN: no records were changed.");
      console.log("Run `npm run migrate:employee-ids -- --apply` to apply the migration.");
      return;
    }

    // Temporary unique values avoid collisions while changing existing unique IDs.
    for (const employee of employees) {
      await Employee.collection.updateOne(
        { _id: employee._id },
        { $set: { employeeId: `MIGRATING-${employee._id}` } }
      );
    }

    for (let index = 0; index < employees.length; index += 1) {
      const employee = employees[index];
      const employeeId = `EMP${String(index + 1).padStart(3, "0")}`;

      await Employee.collection.updateOne(
        { _id: employee._id },
        { $set: { employeeId } }
      );

      console.log(`${employee.employeeId} -> ${employeeId}`);
    }

    await Counter.findOneAndUpdate(
      { _id: "employeeId" },
      { $set: { seq: employees.length } },
      { upsert: true, new: true }
    );

    console.log("Employee ID migration completed successfully.");
  } finally {
    await mongoose.disconnect();
  }
};

migrateEmployeeIds().catch((error) => {
  console.error("Employee ID migration failed:", error);
  process.exitCode = 1;
});
