import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";

import { app } from "../../../src/app.js";
import { createProduct, createSession } from "../../helpers/factories.js";

const PASSWORD = "secret123";

describe("products validation", () => {
  let cookie: string;

  beforeEach(async () => {
    ({ cookie } = await createSession({
      email: "coord@banco.org",
      password: PASSWORD,
    }));
  });

  it("rejects a create body with invalid fields", async () => {
    const res = await request(app)
      .post("/products")
      .set("Cookie", cookie)
      .send({
        name: "A",
        unit: "ton",
        extra: "field",
      });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION");
  });

  it("rejects a create body without unit", async () => {
    const res = await request(app)
      .post("/products")
      .set("Cookie", cookie)
      .send({ name: "Arroz" });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION");
  });

  it("rejects an update with an invalid unit", async () => {
    const target = await createProduct();

    const res = await request(app)
      .patch(`/products/${target.id}`)
      .set("Cookie", cookie)
      .send({ unit: "ton" });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION");
  });

  it("trims the product name", async () => {
    const res = await request(app)
      .post("/products")
      .set("Cookie", cookie)
      .send({ name: "  Arroz  ", unit: "kg" });

    expect(res.status).toBe(201);
    expect(res.body.product.name).toBe("Arroz");
  });
});
