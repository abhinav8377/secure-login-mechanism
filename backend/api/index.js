import dotenv from "dotenv";
import connectDB from "../src/config/db.js";
import createApp from "../src/app.js";

dotenv.config();

let app;
let dbConnected = false;

async function initializeApp() {
  if (!app) {
    if (!dbConnected) {
      await connectDB();
      dbConnected = true;
    }
    app = createApp();
  }
  return app;
}

export default async function handler(req, res) {
  try {
    const app = await initializeApp();
    return app(req, res);
  } catch (error) {
    console.error("Serverless function error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}
