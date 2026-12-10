import mongoose from "mongoose";
import Counter from "../models/counter.model.js";

export const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
    if (!mongoUri) {
      throw new Error("Set MONGODB_URI (or MONGO_URI) in backend/.env");
    }

    const connection = await mongoose.connect(mongoUri);

    // Ensure this collection exists before employee creation transactions run.
    try {
      await Counter.createCollection();
    } catch (error) {
      if (error.code !== 48 && error.codeName !== "NamespaceExists") {
        throw error;
      }
    }

    console.log(`MongoDB Connected: ${connection.connection.host}`);
    return connection;
  } catch (error) {
    console.error("MongoDB Connection Error:", error.message);
    throw error;
  }
};
