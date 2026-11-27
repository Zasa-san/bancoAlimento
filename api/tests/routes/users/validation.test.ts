import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";

import { app } from "../../../src/app.js";
import { createSession } from "../../helpers/factories.js";

const PASSWORD = "secret123";

describe("validation error details", () => {
  let cookie: string;

  beforeEach(async () => {
    ({ cookie } = await createSession({
      email: "coord@banco.org",
      password: PASSWORD,
    }));
  });

  it("returns sanitized zod issues", async () => {
    const res = await request(app).post("/users").set("Cookie", cookie).send({
      name: "A",
      email: "not-an-email",
      password: "short",
      role: "donor",
    });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION");
    expect(res.body.error.message).toBe("Validation failed");
    expect(res.body.error.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          code: "too_small",
          path: ["name"],
        }),
        expect.objectContaining({
          code: "invalid_format",
          path: ["email"],
        }),
        expect.objectContaining({
          code: "too_small",
          path: ["password"],
        }),
        expect.objectContaining({
          code: "invalid_value",
          path: ["role"],
        }),
      ]),
    );

    for (const detail of res.body.error.details) {
      expect(Object.keys(detail).sort()).toEqual(["code", "message", "path"]);
      expect(detail.message).toBeTypeOf("string");
    }
  });
});
