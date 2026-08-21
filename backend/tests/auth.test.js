import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import createApp from "../src/app.js";
import User from "../src/models/User.js";

let mongoServer;
let app;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
  app = createApp(uri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  await User.deleteMany({});
});

describe("Auth API", () => {
  const email = "user@example.com";
  const password = "supersecret1";

  test("registers a new user with a hashed password", async () => {
    const res = await request(app).post("/api/auth/register").send({ email, password });
    expect(res.statusCode).toBe(201);
    const user = await User.findOne({ email });
    expect(user).toBeTruthy();
    // password must never be stored in plaintext
    expect(user.passwordHash).not.toBe(password);
  });

  test("rejects duplicate registration", async () => {
    await request(app).post("/api/auth/register").send({ email, password });
    const res = await request(app).post("/api/auth/register").send({ email, password });
    expect(res.statusCode).toBe(409);
  });

  test("rejects weak password (< 8 chars)", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ email, password: "short" });
    expect(res.statusCode).toBe(400);
  });

  test("logs in with valid credentials and creates a session", async () => {
    await request(app).post("/api/auth/register").send({ email, password });
    const res = await request(app).post("/api/auth/login").send({ email, password });
    expect(res.statusCode).toBe(200);
    expect(res.headers["set-cookie"]).toBeDefined();
  });

  test("rejects login with wrong password", async () => {
    await request(app).post("/api/auth/register").send({ email, password });
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email, password: "wrongpassword" });
    expect(res.statusCode).toBe(401);
  });

  test("locks the account after max failed attempts", async () => {
    await request(app).post("/api/auth/register").send({ email, password });
    for (let i = 0; i < 5; i++) {
      await request(app).post("/api/auth/login").send({ email, password: "wrong" });
    }
    const res = await request(app).post("/api/auth/login").send({ email, password });
    expect(res.statusCode).toBe(423);
  });

  test("protected route requires authentication", async () => {
    const res = await request(app).get("/api/protected/dashboard");
    expect(res.statusCode).toBe(401);
  });

  test("protected route works after login", async () => {
    await request(app).post("/api/auth/register").send({ email, password });
    const agent = request.agent(app);
    await agent.post("/api/auth/login").send({ email, password });
    const res = await agent.get("/api/protected/dashboard");
    expect(res.statusCode).toBe(200);
    expect(res.body.email).toBe(email);
  });
});
