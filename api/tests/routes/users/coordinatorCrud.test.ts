import bcrypt from "bcrypt";
import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";

import { app } from "../../../src/app.js";
import { User } from "../../../src/models/index.js";
import { createSession, createUser } from "../../helpers/factories.js";

const PASSWORD = "secret123";

describe("coordinator user CRUD", () => {
  let cookie: string;

  beforeEach(async () => {
    ({ cookie } = await createSession({
      email: "coord@banco.org",
      password: PASSWORD,
    }));
  });

  it("creates a user", async () => {
    const res = await request(app).post("/users").set("Cookie", cookie).send({
      name: "Voluntario",
      email: "vol@banco.org",
      password: "vol12345",
      role: "volunteer",
      phone: "123456",
    });

    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({
      name: "Voluntario",
      email: "vol@banco.org",
      role: "volunteer",
      phone: "123456",
      active: true,
    });
    expect(res.body.user).not.toHaveProperty("passwordHash");

    const stored = await User.findOne({ email: "vol@banco.org" });

    expect(stored).not.toBeNull();
    expect(stored!.passwordHash).not.toBe("vol12345");
    expect(await bcrypt.compare("vol12345", stored!.passwordHash)).toBe(true);
  });

  it("returns 409 when the email already exists", async () => {
    await createUser({
      email: "vol@banco.org",
      password: PASSWORD,
      role: "volunteer",
    });

    const res = await request(app).post("/users").set("Cookie", cookie).send({
      name: "Otro voluntario",
      email: "vol@banco.org",
      password: "vol12345",
      role: "volunteer",
    });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("EMAIL_IN_USE");
  });

  it("returns 400 with an invalid body", async () => {
    const res = await request(app).post("/users").set("Cookie", cookie).send({
      name: "Voluntario",
      email: "vol@banco.org",
      password: "vol12345",
      role: "donor",
      extra: "field",
    });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION");
  });

  it("lists all users without pagination", async () => {
    await createUser({
      name: "Ana",
      email: "ana@banco.org",
      password: PASSWORD,
      role: "volunteer",
    });
    await createUser({
      name: "Zoe",
      email: "zoe@banco.org",
      password: PASSWORD,
      role: "volunteer",
    });

    const res = await request(app).get("/users").set("Cookie", cookie);

    expect(res.status).toBe(200);
    expect(res.body.users).toHaveLength(3);
    expect(res.body.users.map((user: { name: string }) => user.name)).toEqual([
      "Ana",
      "Test user",
      "Zoe",
    ]);

    for (const user of res.body.users) {
      expect(user).not.toHaveProperty("passwordHash");
    }
  });

  it("returns a user by id", async () => {
    const target = await createUser({
      email: "vol@banco.org",
      password: PASSWORD,
      role: "volunteer",
    });

    const res = await request(app)
      .get(`/users/${target.id}`)
      .set("Cookie", cookie);

    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({
      id: target.id,
      email: "vol@banco.org",
      role: "volunteer",
    });
    expect(res.body.user).not.toHaveProperty("passwordHash");
  });

  it("returns 404 for an unknown or invalid user id", async () => {
    const invalid = await request(app)
      .get("/users/not-an-id")
      .set("Cookie", cookie);
    const missing = await request(app)
      .get("/users/000000000000000000000000")
      .set("Cookie", cookie);

    expect(invalid.status).toBe(404);
    expect(invalid.body.error.code).toBe("USER_NOT_FOUND");
    expect(missing.status).toBe(404);
    expect(missing.body.error.code).toBe("USER_NOT_FOUND");
  });

  it("updates any field of another user", async () => {
    const target = await createUser({
      name: "Original",
      email: "vol@banco.org",
      password: PASSWORD,
      role: "volunteer",
    });

    const res = await request(app)
      .patch(`/users/${target.id}`)
      .set("Cookie", cookie)
      .send({
        name: "Actualizado",
        email: "nuevo@banco.org",
        phone: "555-1234",
        role: "coordinator",
        active: true,
      });

    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({
      name: "Actualizado",
      email: "nuevo@banco.org",
      phone: "555-1234",
      role: "coordinator",
      active: true,
    });

    const stored = await User.findById(target.id);

    expect(stored).toMatchObject({
      name: "Actualizado",
      email: "nuevo@banco.org",
      phone: "555-1234",
      role: "coordinator",
      active: true,
    });
  });

  it("returns 409 when updating to an email already in use", async () => {
    const first = await createUser({
      email: "first@banco.org",
      password: PASSWORD,
      role: "volunteer",
    });
    const second = await createUser({
      email: "second@banco.org",
      password: PASSWORD,
      role: "volunteer",
    });

    const res = await request(app)
      .patch(`/users/${first.id}`)
      .set("Cookie", cookie)
      .send({ email: second.email });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("EMAIL_IN_USE");
  });

  it("returns 400 with an empty update", async () => {
    const target = await createUser({
      email: "vol@banco.org",
      password: PASSWORD,
      role: "volunteer",
    });

    const res = await request(app)
      .patch(`/users/${target.id}`)
      .set("Cookie", cookie)
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION");
  });

  it("deactivates a user without deleting it", async () => {
    const target = await createUser({
      email: "vol@banco.org",
      password: PASSWORD,
      role: "volunteer",
    });

    const res = await request(app)
      .patch(`/users/${target.id}`)
      .set("Cookie", cookie)
      .send({ active: false });

    expect(res.status).toBe(200);
    expect(res.body.user.active).toBe(false);
    expect(await User.findById(target.id)).not.toBeNull();

    const login = await request(app)
      .post("/auth/login")
      .send({ email: target.email, password: PASSWORD });

    expect(login.status).toBe(401);
  });

  it("permanently deletes a user", async () => {
    const target = await createUser({
      email: "vol@banco.org",
      password: PASSWORD,
      role: "volunteer",
    });

    const res = await request(app)
      .delete(`/users/${target.id}`)
      .set("Cookie", cookie);

    expect(res.status).toBe(204);
    expect(await User.findById(target.id)).toBeNull();

    const get = await request(app)
      .get(`/users/${target.id}`)
      .set("Cookie", cookie);

    expect(get.status).toBe(404);
  });
});
