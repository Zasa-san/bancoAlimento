import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";

import { app } from "../../../src/app.js";
import { createSession, createUser } from "../../helpers/factories.js";

const PASSWORD = "secret123";

describe("last active coordinator protection", () => {
  let coordinatorId: string;
  let cookie: string;

  beforeEach(async () => {
    const session = await createSession({
      email: "coord@banco.org",
      password: PASSWORD,
    });

    coordinatorId = session.user.id;
    cookie = session.cookie;
  });

  it("prevents demoting the last active coordinator", async () => {
    const res = await request(app)
      .patch(`/users/${coordinatorId}`)
      .set("Cookie", cookie)
      .send({ role: "volunteer" });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("LAST_COORDINATOR");
  });

  it("prevents deactivating the last active coordinator", async () => {
    const res = await request(app)
      .patch(`/users/${coordinatorId}`)
      .set("Cookie", cookie)
      .send({ active: false });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("LAST_COORDINATOR");
  });

  it("prevents deleting the last active coordinator", async () => {
    const res = await request(app)
      .delete(`/users/${coordinatorId}`)
      .set("Cookie", cookie);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("LAST_COORDINATOR");
  });

  it("allows editing the last active coordinator's data", async () => {
    const res = await request(app)
      .patch(`/users/${coordinatorId}`)
      .set("Cookie", cookie)
      .send({ name: "Coordinador actualizado", email: "nuevo@banco.org" });

    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({
      name: "Coordinador actualizado",
      email: "nuevo@banco.org",
      role: "coordinator",
      active: true,
    });
  });

  it("allows demoting a coordinator when another active one remains", async () => {
    const second = await createUser({
      email: "coord2@banco.org",
      password: PASSWORD,
      role: "coordinator",
    });

    const res = await request(app)
      .patch(`/users/${second.id}`)
      .set("Cookie", cookie)
      .send({ role: "volunteer" });

    expect(res.status).toBe(200);
    expect(res.body.user.role).toBe("volunteer");

    const last = await request(app)
      .patch(`/users/${coordinatorId}`)
      .set("Cookie", cookie)
      .send({ role: "volunteer" });

    expect(last.status).toBe(409);
  });

  it("does not count inactive coordinators as remaining coordinators", async () => {
    await createUser({
      email: "coord2@banco.org",
      password: PASSWORD,
      role: "coordinator",
      active: false,
    });

    const res = await request(app)
      .patch(`/users/${coordinatorId}`)
      .set("Cookie", cookie)
      .send({ role: "volunteer" });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("LAST_COORDINATOR");
  });
});
