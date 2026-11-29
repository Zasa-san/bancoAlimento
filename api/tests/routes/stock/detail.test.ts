import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";

import { app } from "../../../src/app.js";
import {
  createMovement,
  createProduct,
  createSession,
  monthFromNow,
} from "../../helpers/factories.js";

const PASSWORD = "secret123";

describe("stock detail by product", () => {
  let cookie: string;
  let userId: string;
  let arroz: Awaited<ReturnType<typeof createProduct>>;

  beforeEach(async () => {
    const session = await createSession({
      email: "coord@banco.org",
      password: PASSWORD,
    });
    cookie = session.cookie;
    userId = session.user.id;
    arroz = await createProduct({ name: "Arroz", unit: "kg" });
  });

  it("returns lots per month with a summary", async () => {
    await createMovement({
      product: arroz.id,
      createdBy: userId,
      quantity: 50,
      expiryMonth: monthFromNow(1),
    });
    await createMovement({
      product: arroz.id,
      createdBy: userId,
      type: "out",
      quantity: 10,
      expiryMonth: monthFromNow(1),
    });
    await createMovement({
      product: arroz.id,
      createdBy: userId,
      quantity: 30,
      expiryMonth: monthFromNow(6),
    });
    await createMovement({
      product: arroz.id,
      createdBy: userId,
      quantity: 20,
      expiryMonth: monthFromNow(-1),
    });

    const res = await request(app)
      .get(`/stock/${arroz.id}`)
      .set("Cookie", cookie);

    expect(res.status).toBe(200);
    expect(res.body.product).toMatchObject({ id: arroz.id, name: "Arroz" });
    expect(res.body.lots).toEqual([
      { expiryMonth: monthFromNow(-1), quantity: 20, status: "expired" },
      { expiryMonth: monthFromNow(1), quantity: 40, status: "soon" },
      { expiryMonth: monthFromNow(6), quantity: 30, status: "valid" },
    ]);
    expect(res.body.summary).toEqual({
      total: 90,
      available: 70,
      expired: 20,
      soon: 40,
      nextExpiryMonth: monthFromNow(1),
    });
  });

  it("returns empty lots for a product without movements", async () => {
    const res = await request(app)
      .get(`/stock/${arroz.id}`)
      .set("Cookie", cookie);

    expect(res.status).toBe(200);
    expect(res.body.lots).toEqual([]);
    expect(res.body.summary).toEqual({
      total: 0,
      available: 0,
      expired: 0,
      soon: 0,
      nextExpiryMonth: null,
    });
  });

  it("returns 404 for an unknown or invalid product id", async () => {
    const invalid = await request(app)
      .get("/stock/not-an-id")
      .set("Cookie", cookie);
    const missing = await request(app)
      .get("/stock/000000000000000000000000")
      .set("Cookie", cookie);

    expect(invalid.status).toBe(404);
    expect(invalid.body.error.code).toBe("PRODUCT_NOT_FOUND");
    expect(missing.status).toBe(404);
    expect(missing.body.error.code).toBe("PRODUCT_NOT_FOUND");
  });
});
