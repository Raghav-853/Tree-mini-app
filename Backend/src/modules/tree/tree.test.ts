import request from "supertest";
import { app } from "../../test/app";

async function register(username: string) {
  const res = await request(app)
    .post("/api/auth/register")
    .send({ username, password: "secret123" })
    .expect(201);
  return res.body.token as string;
}

describe("tree", () => {
  it("requires auth to create root", async () => {
    await request(app).post("/api/tree").send({ value: 5 }).expect(401);
  });

  it("creates root with auth and fetches subtree", async () => {
    const token = await register("treetester");
    const root = await request(app)
      .post("/api/tree")
      .set("Authorization", `Bearer ${token}`)
      .send({ value: 5 })
      .expect(201);
    const rootId = root.body.id as string;
    const sub = await request(app).get(`/api/tree/${rootId}`).expect(200);
    expect(Array.isArray(sub.body.nodes)).toBe(true);
    expect(sub.body.nodes.length).toBeGreaterThanOrEqual(1);
  });

  it("rejects division by zero on reply", async () => {
    const token = await register("zerodiv");
    const root = await request(app)
      .post("/api/tree")
      .set("Authorization", `Bearer ${token}`)
      .send({ value: 9 })
      .expect(201);
    await request(app)
      .post(`/api/tree/${root.body.id}/reply`)
      .set("Authorization", `Bearer ${token}`)
      .send({ op: "div", delta: 0 })
      .expect(400);
  });
});
