import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true
    },
    passwordHash: {
      type: String,
      required: [true, "Password hash is required"]
    },
    // Account lockout fields
    failedLoginAttempts: {
      type: Number,
      default: 0
    },
    lockUntil: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

// Virtual helper: is the account currently locked?
userSchema.virtual("isLocked").get(function () {
  return this.lockUntil && this.lockUntil.getTime() > Date.now();
});

// Hash password before saving (only when the password field is set/modified)
userSchema.methods.setPassword = async function (plainPassword) {
  this.passwordHash = await bcrypt.hash(plainPassword, 12);
};

userSchema.methods.comparePassword = async function (plainPassword) {
  return bcrypt.compare(plainPassword, this.passwordHash);
};

// Record a failed login, applying a lock when the threshold is reached
userSchema.methods.registerFailedLogin = async function (maxAttempts, lockMs) {
  const updates = { $inc: { failedLoginAttempts: 1 } };
  if (this.failedLoginAttempts + 1 >= maxAttempts) {
    updates.$set = { lockUntil: new Date(Date.now() + lockMs) };
  }
  await this.updateOne(updates);
};

userSchema.methods.resetFailedLogins = async function () {
  await this.updateOne({ $set: { failedLoginAttempts: 0, lockUntil: null } });
};

export default mongoose.model("User", userSchema);
