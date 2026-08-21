import User from "../models/User.js";

/**
 * POST /api/auth/register
 * Creates a new user with a bcrypt-hashed password.
 */
export async function register(req, res) {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: "Password must be at least 8 characters." });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ error: "Email already registered." });
    }

    const user = new User({ email });
    await user.setPassword(password);
    await user.save();

    return res.status(201).json({ message: "User registered successfully." });
  } catch (err) {
    return res.status(500).json({ error: "Registration failed." });
  }
}

/**
 * POST /api/auth/login
 * Authenticates a user. Applies account lockout on repeated failures and
 * regenerates the session to prevent session-fixation attacks.
 */
export async function login(req, res) {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    // 1. Check if the account is already locked.
    const { locked, user } = await req.lockout.isLocked(email);
    if (locked) {
      return res
        .status(423)
        .json({ error: "Account is temporarily locked. Try again later." });
    }

    // 2. Verify credentials. Generic message avoids user enumeration.
    if (!user || !(await user.comparePassword(password))) {
      if (user) {
        const refreshed = await req.lockout.registerFailure(user);
        if (refreshed.isLocked) {
          return res
            .status(423)
            .json({ error: "Account locked due to too many failed attempts." });
        }
      }
      return res.status(401).json({ error: "Invalid email or password." });
    }

    // 3. Success: clear failed attempts and establish a fresh session.
    await req.lockout.reset(user);

    // Regenerate session id to prevent session fixation.
    req.session.regenerate((err) => {
      if (err) return res.status(500).json({ error: "Login failed." });
      req.session.userId = user._id.toString();
      req.session.email = user.email;
      return res.json({ message: "Logged in successfully.", email: user.email });
    });
  } catch (err) {
    return res.status(500).json({ error: "Login failed." });
  }
}

/**
 * POST /api/auth/logout
 * Destroys the session on the server (and clears the cookie).
 */
export function logout(req, res) {
  req.session.destroy((err) => {
    if (err) return res.status(500).json({ error: "Logout failed." });
    res.clearCookie("sid");
    return res.json({ message: "Logged out successfully." });
  });
}

/**
 * GET /api/protected/dashboard
 * Protected resource (requires a valid session). Returns the logged-in email,
 * which the frontend uses to render the "You are logged in as ..." page.
 */
export function dashboard(req, res) {
  return res.json({
    message: `Welcome to the dashboard, ${req.session.email}.`,
    email: req.session.email
  });
}
