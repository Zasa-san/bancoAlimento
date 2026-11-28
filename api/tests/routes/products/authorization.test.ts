import request from "supertest";
import { describe, expect, it } from "vitest";

import { app } from "../../../src/app.js";
import { createProduct, createSession } from "../../helpers/factories.js";

const PASSWORD = "secret123";

describe("products authorization", () => {
  it("requires authentication on every products route", async () => {
    const responses = await Promise.all([
      request(app).get("/products"),
      request(app).get("/products/000000000000000000000000"),
      request(app).post("/products").send({ name: "Arroz", unit: "kg" }),
      request(app)
        .patch("/products/000000000000000000000000")
        .send({ name: "Arroz" }),
      request(app).delete("/products/000000000000000000000000"),
    ]);

    for (const res of responses) {
      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe("AUTH_REQUIRED");
    }
  });

  it("allows volunteers to read products", async () => {
    const { cookie } = await createSession({
      email: "vol@banco.org",
      password: PASSWORD,
      role: "volunteer",
    });
    const target = await createProduct({ name: "Arroz", unit: "kg" });

    const list = await request(app).get("/products").set("Cookie", cookie);
    const get = await request(app)
      .get(`/products/${target.id}`)
      .set("Cookie", cookie);

    expect(list.status).toBe(200);
    expect(list.body.products).toHaveLength(1);
    expect(get.status).toBe(200);
    expect(get.body.product.name).toBe("Arroz");
  });

  it("forbids volunteers from managing products", async () => {
    const { cookie } = await createSession({
      email: "vol@banco.org",
      password: PASSWORD,
      role: "volunteer",
    });
    const target = await createProduct();

    const responses = await Promise.all([
      request(app)
        .post("/products")
        .set("Cookie", cookie)
        .send({ name: "Arroz", unit: "kg" }),
      request(app)
        .patch(`/products/${target.id}`)
        .set("Cookie", cookie)
        .send({ name: "Hackeado" }),
      request(app).delete(`/products/${target.id}`).set("Cookie", cookie),
    ]);

    for (const res of responses) {
      expect(res.status).toBe(403);
      expect(res.body.error.code).toBe("FORBIDDEN");
    }
  });
});
