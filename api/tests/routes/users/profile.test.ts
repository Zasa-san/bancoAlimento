import request from "supertest";
import { describe, expect, it } from "vitest";

import { app } from "../../../src/app.js";
import { User } from "../../../src/models/index.js";
import { createSession } from "../../helpers/factories.js";

const PASSWORD = "secret123";

const createVolunteerSession = async () =>
  createSession({
    name: "Voluntario",
    email: "vol@banco.org",
    password: PASSWORD,
    role: "volunteer",
    phone: "111-111",
  });

describe("own profile", () => {
  it("updates the authenticated user's name and phone", async () => {
    const { cookie, user } = await createVolunteerSession();

    const res = await request(app)
      .patch("/users/me")
      .set("Cookie", cookie)
      .send({ name: "Nombre nuevo", phone: "222-222" });

    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({
      id: user.id,
      name: "Nombre nuevo",
      email: "vol@banco.org",
      phone: "222-222",
      role: "volunteer",
      active: true,
    });
    expect(res.body.user).not.toHaveProperty("passwordHash");

    const stored = await User.findById(user.id);

    expect(stored).toMatchObject({
      name: "Nombre nuevo",
      phone: "222-222",
      email: "vol@banco.org",
    });
  });

  it("clears the phone with null", async () => {
    const { cookie } = await createVolunteerSession();

    const res = await request(app)
      .patch("/users/me")
      .set("Cookie", cookie)
      .send({ phone: null });

    expect(res.status).toBe(200);
    expect(res.body.user.phone).toBeNull();
  });

  it("rejects email, role and active changes", async () => {
    const { cookie, user } = await createVolunteerSession();

    const bodies = [
      { email: "nuevo@banco.org" },
      { role: "coordinator" },
      { active: false },
    ];

    for (const body of bodies) {
      const res = await request(app)
        .patch("/users/me")
        .set("Cookie", cookie)
        .send(body);

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe("VALIDATION");
    }

    const stored = await User.findById(user.id);

    expect(stored).toMatchObject({
      email: "vol@banco.org",
      role: "volunteer",
      active: true,
    });
  });

  it("rejects an empty update", async () => {
    const { cookie } = await createVolunteerSession();

    const res = await request(app)
      .patch("/users/me")
      .set("Cookie", cookie)
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION");
  });

  it("allows a coordinator to update their own profile", async () => {
    const { cookie } = await createSession({
      email: "coord@banco.org",
      password: PASSWORD,
    });

    const res = await request(app)
      .patch("/users/me")
      .set("Cookie", cookie)
      .send({ name: "Coordinador renombrado", phone: "333-333" });

    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({
      name: "Coordinador renombrado",
      phone: "333-333",
      role: "coordinator",
    });
  });
});
