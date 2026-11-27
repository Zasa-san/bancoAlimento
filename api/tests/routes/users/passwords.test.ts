import request from "supertest";
import { describe, expect, it } from "vitest";

import { app } from "../../../src/app.js";
import { createSession, createUser } from "../../helpers/factories.js";

const PASSWORD = "secret123";
const NEW_PASSWORD = "newpass123";

describe("password changes", () => {
  it("changes the authenticated user's password", async () => {
    const { cookie } = await createSession({
      email: "vol@banco.org",
      password: PASSWORD,
      role: "volunteer",
    });

    const res = await request(app)
      .patch("/users/me/password")
      .set("Cookie", cookie)
      .send({ currentPassword: PASSWORD, newPassword: NEW_PASSWORD });

    expect(res.status).toBe(204);

    const oldLogin = await request(app)
      .post("/auth/login")
      .send({ email: "vol@banco.org", password: PASSWORD });
    const newLogin = await request(app)
      .post("/auth/login")
      .send({ email: "vol@banco.org", password: NEW_PASSWORD });

    expect(oldLogin.status).toBe(401);
    expect(newLogin.status).toBe(200);
  });

  it("rejects a wrong current password", async () => {
    const { cookie } = await createSession({
      email: "vol@banco.org",
      password: PASSWORD,
      role: "volunteer",
    });

    const res = await request(app)
      .patch("/users/me/password")
      .set("Cookie", cookie)
      .send({ currentPassword: "wrong-password", newPassword: NEW_PASSWORD });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("INVALID_CURRENT_PASSWORD");

    const login = await request(app)
      .post("/auth/login")
      .send({ email: "vol@banco.org", password: PASSWORD });

    expect(login.status).toBe(200);
  });

  it("rejects a new password that is too short", async () => {
    const { cookie } = await createSession({
      email: "vol@banco.org",
      password: PASSWORD,
      role: "volunteer",
    });

    const res = await request(app)
      .patch("/users/me/password")
      .set("Cookie", cookie)
      .send({ currentPassword: PASSWORD, newPassword: "short" });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION");
  });

  it("allows a coordinator to change another user's password", async () => {
    const coordinator = await createSession({
      email: "coord@banco.org",
      password: PASSWORD,
    });
    const volunteer = await createUser({
      email: "vol@banco.org",
      password: PASSWORD,
      role: "volunteer",
    });

    const res = await request(app)
      .patch(`/users/${volunteer.id}`)
      .set("Cookie", coordinator.cookie)
      .send({ password: NEW_PASSWORD });

    expect(res.status).toBe(200);

    const login = await request(app)
      .post("/auth/login")
      .send({ email: "vol@banco.org", password: NEW_PASSWORD });

    expect(login.status).toBe(200);
  });

  it("requires the current password when a coordinator changes their own", async () => {
    const coordinator = await createSession({
      email: "coord@banco.org",
      password: PASSWORD,
    });
    const url = `/users/${coordinator.user.id}`;

    const withoutCurrent = await request(app)
      .patch(url)
      .set("Cookie", coordinator.cookie)
      .send({ password: NEW_PASSWORD });
    const wrongCurrent = await request(app)
      .patch(url)
      .set("Cookie", coordinator.cookie)
      .send({ password: NEW_PASSWORD, currentPassword: "wrong-password" });

    expect(withoutCurrent.status).toBe(400);
    expect(withoutCurrent.body.error.code).toBe("CURRENT_PASSWORD_REQUIRED");
    expect(wrongCurrent.status).toBe(400);
    expect(wrongCurrent.body.error.code).toBe("INVALID_CURRENT_PASSWORD");

    const valid = await request(app)
      .patch(url)
      .set("Cookie", coordinator.cookie)
      .send({ password: NEW_PASSWORD, currentPassword: PASSWORD });

    expect(valid.status).toBe(200);

    const login = await request(app)
      .post("/auth/login")
      .send({ email: "coord@banco.org", password: NEW_PASSWORD });

    expect(login.status).toBe(200);
  });
});
