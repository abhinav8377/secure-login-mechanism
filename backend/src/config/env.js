import dotenv from "dotenv";

dotenv.config();

export default {
  PORT: process.env.PORT || 3001,
  MONGO_URI: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/secure_login",
  SESSION_SECRET: process.env.SESSION_SECRET || "change-me-in-production",
  // Security tuning
  RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS || "15") * 60 * 1000,
  RATE_LIMIT_MAX: parseInt(process.env.RATE_LIMIT_MAX || "100"),
  LOGIN_RATE_LIMIT_WINDOW_MS: parseInt(process.env.LOGIN_RATE_LIMIT_WINDOW_MS || "15") * 60 * 1000,
  LOGIN_RATE_LIMIT_MAX: parseInt(process.env.LOGIN_RATE_LIMIT_MAX || "10"),
  MAX_FAILED_ATTEMPTS: parseInt(process.env.MAX_FAILED_ATTEMPTS || "5"),
  LOCK_DURATION_MS: parseInt(process.env.LOCK_DURATION_MS || "15") * 60 * 1000,
  BCRYPT_ROUNDS: parseInt(process.env.BCRYPT_ROUNDS || "12"),
  NODE_ENV: process.env.NODE_ENV || "development"
};
