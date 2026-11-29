import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";

import { app } from "../../../src/app.js";
import { StockMovement } from "../../../src/models/index.js";
import {
  createMovement,
  createProduct,
  createSession,
  monthFromNow,
} from "../../helpers/factories.js";

const PASSWORD = "secret123";

describe("stock movements creation", () => {
  let cookie: string;
  let userId: string;
  let product: Awaited<ReturnType<typeof createProduct>>;

  beforeEach(async () => {
    const session = await createSession({
      email: "coord@banco.org",
      password: PASSWORD,
    });
    cookie = session.cookie;
    userId = session.user.id;
    product = await createProduct({ name: "Arroz", unit: "kg" });
  });

  it("registers an ingress and normalizes the expiry month", async () => {
    const expiryMonth = monthFromNow(6);

    const res = await request(app)
      .post("/movements/in")
      .set("Cookie", cookie)
      .send({
        product: product.id,
        quantity: 50,
        expiryDate: `${expiryMonth}-15`,
        notes: "Donación de empresa local",
      });

    expect(res.status).toBe(201);
    expect(res.body.movement).toMatchObject({
      type: "in",
      quantity: 50,
      expiryDate: `${expiryMonth}-15`,
      expiryMonth,
      reason: "donation",
      notes: "Donación de empresa local",
      product: { id: product.id, name: "Arroz", unit: "kg" },
      createdBy: "coord@banco.org",
    });

    expect(await StockMovement.countDocuments()).toBe(1);
  });

  it("allows volunteers to register ingress", async () => {
    const volunteer = await createSession({
      email: "vol@banco.org",
      password: PASSWORD,
      role: "volunteer",
    });

    const res = await request(app)
      .post("/movements/in")
      .set("Cookie", volunteer.cookie)
      .send({
        product: product.id,
        quantity: 5,
        expiryDate: `${monthFromNow(4)}-10`,
      });

    expect(res.status).toBe(201);
    expect(res.body.movement.createdBy).toBe(volunteer.user.email);
  });

  it("rejects ingress for an inactive product", async () => {
    const inactive = await createProduct({ name: "Inactivo", active: false });

    const res = await request(app)
      .post("/movements/in")
      .set("Cookie", cookie)
      .send({
        product: inactive.id,
        quantity: 5,
        expiryDate: `${monthFromNow(4)}-10`,
      });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("PRODUCT_INACTIVE");
  });

  it("accepts ingress with an already expired month", async () => {
    const expiryMonth = monthFromNow(-2);

    const res = await request(app)
      .post("/movements/in")
      .set("Cookie", cookie)
      .send({
        product: product.id,
        quantity: 5,
        expiryDate: `${expiryMonth}-10`,
      });

    expect(res.status).toBe(201);
    expect(res.body.movement.expiryMonth).toBe(expiryMonth);
  });

  it("returns 404 for an unknown product", async () => {
    const res = await request(app)
      .post("/movements/in")
      .set("Cookie", cookie)
      .send({
        product: "000000000000000000000000",
        quantity: 5,
        expiryDate: `${monthFromNow(4)}-10`,
      });

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe("PRODUCT_NOT_FOUND");
  });

  it("registers an egress discounting the chosen lot", async () => {
    const expiryMonth = monthFromNow(3);
    await createMovement({
      product: product.id,
      createdBy: userId,
      quantity: 50,
      expiryMonth,
    });

    const res = await request(app)
      .post("/movements/out")
      .set("Cookie", cookie)
      .send({
        product: product.id,
        quantity: 20,
        expiryDate: `${expiryMonth}-15`,
        reason: "loss",
      });

    expect(res.status).toBe(201);
    expect(res.body.movement).toMatchObject({
      type: "out",
      quantity: 20,
      expiryMonth,
      reason: "loss",
    });

    const stock = await request(app).get("/stock").set("Cookie", cookie);

    expect(stock.body.lots).toHaveLength(1);
    expect(stock.body.lots[0].quantity).toBe(30);
  });

  it("allows emptying a lot exactly", async () => {
    const expiryMonth = monthFromNow(3);
    await createMovement({
      product: product.id,
      createdBy: userId,
      quantity: 10,
      expiryMonth,
    });

    const res = await request(app)
      .post("/movements/out")
      .set("Cookie", cookie)
      .send({
        product: product.id,
        quantity: 10,
        expiryDate: `${expiryMonth}-15`,
        reason: "expired",
      });

    expect(res.status).toBe(201);

    const stock = await request(app).get("/stock").set("Cookie", cookie);

    expect(stock.body.lots).toHaveLength(0);
    expect(stock.body.total).toBe(0);
  });

  it("forbids volunteers from registering egress", async () => {
    const volunteer = await createSession({
      email: "vol@banco.org",
      password: PASSWORD,
      role: "volunteer",
    });
    const expiryMonth = monthFromNow(3);
    await createMovement({
      product: product.id,
      createdBy: userId,
      quantity: 50,
      expiryMonth,
    });

    const res = await request(app)
      .post("/movements/out")
      .set("Cookie", volunteer.cookie)
      .send({
        product: product.id,
        quantity: 5,
        expiryDate: `${expiryMonth}-15`,
        reason: "loss",
      });

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe("FORBIDDEN");
    expect(await StockMovement.countDocuments()).toBe(1);
  });

  it("rejects a negative egress quantity", async () => {
    const expiryMonth = monthFromNow(3);
    await createMovement({
      product: product.id,
      createdBy: userId,
      quantity: 10,
      expiryMonth,
    });

    const res = await request(app)
      .post("/movements/out")
      .set("Cookie", cookie)
      .send({
        product: product.id,
        quantity: -1,
        expiryDate: `${expiryMonth}-15`,
        reason: "loss",
      });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION");

    const stock = await request(app).get("/stock").set("Cookie", cookie);

    expect(stock.body.lots[0].quantity).toBe(10);
  });

  it("returns 404 when the lot has no stock", async () => {
    const res = await request(app)
      .post("/movements/out")
      .set("Cookie", cookie)
      .send({
        product: product.id,
        quantity: 5,
        expiryDate: `${monthFromNow(3)}-15`,
        reason: "loss",
      });

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe("STOCK_NOT_FOUND");
  });

  it("returns 409 when the quantity exceeds the lot stock", async () => {
    const expiryMonth = monthFromNow(3);
    await createMovement({
      product: product.id,
      createdBy: userId,
      quantity: 10,
      expiryMonth,
    });

    const res = await request(app)
      .post("/movements/out")
      .set("Cookie", cookie)
      .send({
        product: product.id,
        quantity: 11,
        expiryDate: `${expiryMonth}-15`,
        reason: "adjustment",
      });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("STOCK_INSUFFICIENT");
    expect(await StockMovement.countDocuments()).toBe(1);
  });

  it("allows egress from an inactive product to drain its stock", async () => {
    const inactive = await createProduct({ name: "Inactivo", active: false });
    const expiryMonth = monthFromNow(3);
    await createMovement({
      product: inactive.id,
      createdBy: userId,
      quantity: 10,
      expiryMonth,
    });

    const res = await request(app)
      .post("/movements/out")
      .set("Cookie", cookie)
      .send({
        product: inactive.id,
        quantity: 4,
        expiryDate: `${expiryMonth}-15`,
        reason: "expired",
      });

    expect(res.status).toBe(201);
  });

  it("rejects invalid ingress bodies", async () => {
    const valid = {
      product: product.id,
      quantity: 5,
      expiryDate: `${monthFromNow(4)}-10`,
    };

    const responses = await Promise.all([
      request(app)
        .post("/movements/in")
        .set("Cookie", cookie)
        .send({ ...valid, quantity: 0 }),
      request(app)
        .post("/movements/in")
        .set("Cookie", cookie)
        .send({ ...valid, quantity: -3 }),
      request(app)
        .post("/movements/in")
        .set("Cookie", cookie)
        .send({ ...valid, quantity: 1.5 }),
      request(app)
        .post("/movements/in")
        .set("Cookie", cookie)
        .send({ ...valid, expiryDate: "2027-13-40" }),
      request(app)
        .post("/movements/in")
        .set("Cookie", cookie)
        .send({ ...valid, reason: "donation" }),
      request(app)
        .post("/movements/in")
        .set("Cookie", cookie)
        .send({ ...valid, extra: "field" }),
    ]);

    for (const res of responses) {
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe("VALIDATION");
    }
  });

  it("rejects invalid egress bodies", async () => {
    const valid = {
      product: product.id,
      quantity: 5,
      expiryDate: `${monthFromNow(4)}-10`,
      reason: "loss",
    };

    const responses = await Promise.all([
      request(app)
        .post("/movements/out")
        .set("Cookie", cookie)
        .send({ ...valid, reason: "donation" }),
      request(app)
        .post("/movements/out")
        .set("Cookie", cookie)
        .send({ ...valid, quantity: 1.5 }),
      request(app).post("/movements/out").set("Cookie", cookie).send({
        product: product.id,
        quantity: 5,
        expiryDate: valid.expiryDate,
      }),
    ]);

    for (const res of responses) {
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe("VALIDATION");
    }
  });
});
