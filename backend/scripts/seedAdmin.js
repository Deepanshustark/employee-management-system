import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../src/config/db.js";
import User from "../src/models/user.model.js";

const seedAdmin = async () => {
  try {
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;
    const name = process.env.ADMIN_NAME?.trim() || "System Admin";

    if (!email || !password) {
      throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD must be set in backend/.env");
    }

    if (password.length < 8) {
      throw new Error("Admin password must contain at least 8 characters");
    }

    await connectDB();

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      if (existingUser.role !== "Admin") {
        throw new Error("This email already belongs to a non-admin user");
      }
      console.log("Admin account already exists.");
      return;
    }

    await User.create({
      name,
      email,
      password,
      role: "Admin",
    });

    console.log("Admin account created successfully.");
  } finally {
    await mongoose.disconnect();
  }
};

seedAdmin().catch((error) => {
  console.error("Admin seed failed:", error.message);
  process.exitCode = 1;
});
