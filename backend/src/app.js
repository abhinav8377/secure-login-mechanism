import express from "express";
import cors from "cors";
import sessionMiddleware from "./middleware/sessionMiddleware.js";
import { globalLimiter } from "./middleware/rateLimiter.js";
import authRoutes from "./routes/authRoutes.js";
import protectedRoutes from "./routes/protectedRoutes.js";

/**
 * Application factory.
 * Returns a configured Express app. The MongoDB URI can be injected (used by
 * tests with an in-memory database) to avoid depending on a live connection.
 */
export default function createApp(mongoUri) {
  const app = express();

  app.use(
    cors({
      origin: process.env.FRONTEND_ORIGIN || "http://localhost:5173",
      credentials: true
    })
  );
  app.use(express.json());
  app.use(globalLimiter);
  app.use(sessionMiddleware(mongoUri));

  app.get("/health", (req, res) => res.json({ status: "ok" }));
  app.use("/api/auth", authRoutes);
  app.use("/api/protected", protectedRoutes);

  // Central error handler
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: "Internal server error." });
  });

  return app;
}
