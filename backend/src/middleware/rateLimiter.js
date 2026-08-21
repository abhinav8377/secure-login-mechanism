import rateLimit from "express-rate-limit";
import config from "../config/env.js";

/**
 * Global API rate limiter (protects the whole backend from abuse).
 */
export const globalLimiter = rateLimit({
  windowMs: config.RATE_LIMIT_WINDOW_MS,
  max: config.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests, please try again later." }
});

/**
 * Stricter limiter for the login endpoint (slows down brute-force attempts).
 * Keyed by IP.
 */
export const loginLimiter = rateLimit({
  windowMs: config.LOGIN_RATE_LIMIT_WINDOW_MS,
  max: config.LOGIN_RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many login attempts from this IP, please try again later." }
});
