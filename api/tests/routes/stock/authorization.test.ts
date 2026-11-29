import request from "supertest";
import { describe, expect, it } from "vitest";

import { app } from "../../../src/app.js";
import {
  createProduct,
  createSession,
  monthFromNow,
} from "../../helpers/factories.js";

const PASSWORD = "secret123";

describe("stock authorization", () => {
  it("requires authentication on every stock route", async () => {
    const responses = await Promise.all([
      request(app).get("/stock"),
      request(app).get("/movements"),
      request(app).get("/stock/000000000000000000000000"),
      request(app).post("/movements/in").send({}),
      request(app).post("/movements/out").send({}),
    ]);

    for (const res of responses) {
      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe("AUTH_REQUIRED");
    }
  });

  it("lets volunteers read everything but only move stock in", async () => {
    const { cookie } = await createSession({
      email: "vol@banco.org",
      password: PASSWORD,
      role: "volunteer",
    });
    const product = await createProduct({ name: "Arroz", unit: "kg" });

    const list = await request(app).get("/stock").set("Cookie", cookie);
    const detail = await request(app)
      .get(`/stock/${product.id}`)
      .set("Cookie", cookie);
    const history = await request(app).get("/movements").set("Cookie", cookie);
    const egress = await request(app)
      .post("/movements/out")
      .set("Cookie", cookie)
      .send({
        product: product.id,
        quantity: 5,
        expiryDate: `${monthFromNow(3)}-15`,
        reason: "loss",
      });

    expect(list.status).toBe(200);
    expect(detail.status).toBe(200);
    expect(history.status).toBe(200);
    expect(egress.status).toBe(403);
    expect(egress.body.error.code).toBe("FORBIDDEN");
  });
});
