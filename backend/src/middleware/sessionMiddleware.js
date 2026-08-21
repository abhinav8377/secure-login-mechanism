import session from "express-session";
import MongoStore from "connect-mongo";
import config from "../config/env.js";

/**
 * Secure session middleware.
 *
 * Security measures:
 *  - httpOnly: cookies are not readable by client-side JS (mitigates XSS token theft)
 *  - sameSite: "strict" protects against CSRF
 *  - secure: only sent over HTTPS in production
 *  - rolling: session expiry is refreshed on activity
 *  - store: sessions persisted in MongoDB (survive restarts, can be invalidated)
 */
const sessionMiddleware = (mongoUri) =>
  session({
    name: "sid",
    secret: config.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    rolling: true,
    store: MongoStore.create({
      mongoUrl: mongoUri || config.MONGO_URI,
      ttl: 60 * 60,
      collectionName: "sessions"
    }),
    cookie: {
      httpOnly: true,
      sameSite: "strict",
      secure: config.NODE_ENV === "production",
      maxAge: 60 * 60 * 1000
    }
  });

export default sessionMiddleware;
