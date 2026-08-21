import User from "../models/User.js";
import config from "../config/env.js";

/**
 * Account lockout middleware for the login route.
 *
 * Responsibilities:
 *  1. Resolve the user by email and block the request if the account is locked.
 *  2. After a failed password check, record the attempt and lock the account
 *     once the configured threshold is reached.
 *
 * The actual password comparison happens in the controller; this middleware
 * exposes helpers that the controller calls. To keep concerns separated we
 * attach a small `lockout` object to the request.
 */
export default function lockoutMiddleware(req, res, next) {
  req.lockout = {
    async isLocked(email) {
      const user = await User.findOne({ email: email.toLowerCase() }).select(
        "+failedLoginAttempts +lockUntil"
      );
      if (!user) return { locked: false, user: null };
      return { locked: user.isLocked, user };
    },

    async registerFailure(user) {
      await user.registerFailedLogin(config.MAX_FAILED_ATTEMPTS, config.LOCK_DURATION_MS);
      const refreshed = await User.findById(user._id).select("+failedLoginAttempts +lockUntil");
      return refreshed;
    },

    async reset(user) {
      await user.resetFailedLogins();
    }
  };
  next();
}
