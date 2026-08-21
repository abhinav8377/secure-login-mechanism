import mongoose from "mongoose";
import config from "./env.js";

const connectDB = async (uri) => {
  const dbUri = uri || config.MONGO_URI;
  const conn = await mongoose.connect(dbUri, {
    serverSelectionTimeoutMS: 5000
  });
  console.log(`MongoDB connected: ${conn.connection.host}`);
  return conn;
};

export default connectDB;
