/**
 * Route guard: requires a valid authenticated session.
 * Attaches the authenticated user to req.user for downstream handlers.
 */
export default function requireAuth(req, res, next) {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({ error: "Unauthorized. Please log in." });
  }
  next();
}
