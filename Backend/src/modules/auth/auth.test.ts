import request from "supertest";
import { app } from "../../test/app";

describe("auth", () => {
  it("registers and returns token", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ username: "userA", password: "secret123" })
      .expect(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.username).toBe("userA");
  });

  it("prevents duplicate username", async () => {
    await request(app)
      .post("/api/auth/register")
      .send({ username: "dup", password: "secret123" })
      .expect(201);
    await request(app)
      .post("/api/auth/register")
      .send({ username: "dup", password: "secret123" })
      .expect(409);
  });

  it("logs in with valid credentials", async () => {
    await request(app)
      .post("/api/auth/register")
      .send({ username: "userB", password: "secret123" })
      .expect(201);
    const res = await request(app)
      .post("/api/auth/login")
      .send({ username: "userB", password: "secret123" })
      .expect(200);
    expect(res.body.token).toBeTruthy();
  });

  it("rejects bad credentials", async () => {
    await request(app)
      .post("/api/auth/register")
      .send({ username: "userC", password: "secret123" })
      .expect(201);
    await request(app)
      .post("/api/auth/login")
      .send({ username: "userC", password: "wrongpw" })
      .expect(401);
  });
});
