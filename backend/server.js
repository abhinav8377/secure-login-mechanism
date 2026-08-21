import dotenv from "dotenv";
import connectDB from "./src/config/db.js";
import createApp from "./src/app.js";
import config from "./src/config/env.js";

dotenv.config();

async function start() {
  await connectDB();
  const app = createApp();
  app.listen(config.PORT, () => {
    console.log(`Server running on http://localhost:${config.PORT}`);
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
