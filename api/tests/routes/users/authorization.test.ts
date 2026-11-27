import request from "supertest";
import { describe, expect, it } from "vitest";

import { app } from "../../../src/app.js";
import { createSession, createUser } from "../../helpers/factories.js";

const PASSWORD = "secret123";

describe("users authorization", () => {
  it("requires authentication on every users route", async () => {
    const responses = await Promise.all([
      request(app).get("/users"),
      request(app).post("/users").send({ name: "User" }),
      request(app)
        .patch("/users/000000000000000000000000")
        .send({ name: "User" }),
      request(app).delete("/users/000000000000000000000000"),
      request(app).patch("/users/me").send({ name: "User" }),
      request(app)
        .patch("/users/me/password")
        .send({ currentPassword: "x", newPassword: "newpass123" }),
    ]);

    for (const res of responses) {
      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe("AUTH_REQUIRED");
    }
  });

  it("forbids volunteers from the coordinator routes", async () => {
    const { cookie } = await createSession({
      email: "vol@banco.org",
      password: PASSWORD,
      role: "volunteer",
    });
    const target = await createUser({
      email: "other@banco.org",
      password: PASSWORD,
      role: "volunteer",
    });

    const responses = await Promise.all([
      request(app).get("/users").set("Cookie", cookie),
      request(app).get(`/users/${target.id}`).set("Cookie", cookie),
      request(app).post("/users").set("Cookie", cookie).send({
        name: "Nuevo",
        email: "nuevo@banco.org",
        password: "newpass123",
        role: "volunteer",
      }),
      request(app)
        .patch(`/users/${target.id}`)
        .set("Cookie", cookie)
        .send({ name: "Hackeado" }),
      request(app).delete(`/users/${target.id}`).set("Cookie", cookie),
    ]);

    for (const res of responses) {
      expect(res.status).toBe(403);
      expect(res.body.error.code).toBe("FORBIDDEN");
    }
  });

  it("invalidates the session when the user is deactivated", async () => {
    const coordinator = await createSession({
      email: "coord@banco.org",
      password: PASSWORD,
    });
    const volunteer = await createSession({
      email: "vol@banco.org",
      password: PASSWORD,
      role: "volunteer",
    });

    await request(app)
      .patch(`/users/${volunteer.user.id}`)
      .set("Cookie", coordinator.cookie)
      .send({ active: false });

    const res = await request(app)
      .get("/auth/me")
      .set("Cookie", volunteer.cookie);

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("INVALID_TOKEN");
  });

  it("invalidates the session when the user is deleted", async () => {
    const coordinator = await createSession({
      email: "coord@banco.org",
      password: PASSWORD,
    });
    const volunteer = await createSession({
      email: "vol@banco.org",
      password: PASSWORD,
      role: "volunteer",
    });

    await request(app)
      .delete(`/users/${volunteer.user.id}`)
      .set("Cookie", coordinator.cookie);

    const res = await request(app)
      .get("/auth/me")
      .set("Cookie", volunteer.cookie);

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("INVALID_TOKEN");
  });

  it("applies a role change to existing sessions", async () => {
    const coordinator = await createSession({
      email: "coord@banco.org",
      password: PASSWORD,
    });
    const volunteer = await createSession({
      email: "vol@banco.org",
      password: PASSWORD,
      role: "volunteer",
    });

    await request(app)
      .patch(`/users/${volunteer.user.id}`)
      .set("Cookie", coordinator.cookie)
      .send({ role: "coordinator" });

    const res = await request(app)
      .get("/users")
      .set("Cookie", volunteer.cookie);

    expect(res.status).toBe(200);
  });
});
