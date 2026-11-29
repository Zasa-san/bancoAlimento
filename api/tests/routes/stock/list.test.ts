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

describe("stock list", () => {
  let cookie: string;
  let userId: string;
  let arroz: Awaited<ReturnType<typeof createProduct>>;
  let fideos: Awaited<ReturnType<typeof createProduct>>;

  beforeEach(async () => {
    const session = await createSession({
      email: "coord@banco.org",
      password: PASSWORD,
    });
    cookie = session.cookie;
    userId = session.user.id;
    arroz = await createProduct({ name: "Arroz", unit: "kg" });
    fideos = await createProduct({ name: "Fideos", unit: "package" });
  });

  const seedLots = async () => {
    await createMovement({
      product: arroz.id,
      createdBy: userId,
      quantity: 50,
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
      type: "out",
      quantity: 10,
      expiryMonth: monthFromNow(1),
    });
    await createMovement({
      product: fideos.id,
      createdBy: userId,
      quantity: 80,
      expiryMonth: monthFromNow(-1),
    });
  };

  it("groups movements into lots by product and expiry month", async () => {
    await seedLots();

    const res = await request(app).get("/stock").set("Cookie", cookie);

    expect(res.status).toBe(200);
    expect(res.body.total).toBe(3);
    expect(res.body.lots).toHaveLength(3);

    const soonLot = res.body.lots.find(
      (lot: { product: { id: string }; expiryMonth: string }) =>
        lot.product.id === arroz.id && lot.expiryMonth === monthFromNow(1),
    );

    expect(soonLot.quantity).toBe(40);
    expect(soonLot.product).toMatchObject({
      name: "Arroz",
      unit: "kg",
      active: true,
    });
  });

  it("computes expired, soon and valid statuses", async () => {
    await createMovement({
      product: arroz.id,
      createdBy: userId,
      expiryMonth: monthFromNow(-1),
    });
    await createMovement({
      product: arroz.id,
      createdBy: userId,
      expiryMonth: monthFromNow(0),
    });
    await createMovement({
      product: arroz.id,
      createdBy: userId,
      expiryMonth: monthFromNow(1),
    });
    await createMovement({
      product: arroz.id,
      createdBy: userId,
      expiryMonth: monthFromNow(2),
    });

    const res = await request(app).get("/stock").set("Cookie", cookie);
    const byMonth = new Map(
      res.body.lots.map((lot: { expiryMonth: string; status: string }) => [
        lot.expiryMonth,
        lot.status,
      ]),
    );

    expect(byMonth.get(monthFromNow(-1))).toBe("expired");
    expect(byMonth.get(monthFromNow(0))).toBe("expired");
    expect(byMonth.get(monthFromNow(1))).toBe("soon");
    expect(byMonth.get(monthFromNow(2))).toBe("valid");
  });

  it("hides lots whose stock reached zero", async () => {
    const expiryMonth = monthFromNow(2);
    await createMovement({
      product: arroz.id,
      createdBy: userId,
      quantity: 10,
      expiryMonth,
    });
    await createMovement({
      product: arroz.id,
      createdBy: userId,
      type: "out",
      quantity: 10,
      expiryMonth,
    });

    const res = await request(app).get("/stock").set("Cookie", cookie);

    expect(res.body.total).toBe(0);
    expect(res.body.lots).toHaveLength(0);
  });

  it("searches by product name case-insensitively", async () => {
    await seedLots();

    const res = await request(app)
      .get("/stock?search=ARR")
      .set("Cookie", cookie);

    expect(res.body.total).toBe(2);
    for (const lot of res.body.lots) {
      expect(lot.product.name).toBe("Arroz");
    }
  });

  it("filters by product", async () => {
    await seedLots();

    const byProduct = await request(app)
      .get(`/stock?productId=${arroz.id}`)
      .set("Cookie", cookie);

    expect(byProduct.body.total).toBe(2);
    expect(byProduct.body.lots[0].product.id).toBe(arroz.id);
    expect(byProduct.body.lots[1].product.id).toBe(arroz.id);
  });

  it("sorts by expiry month and name", async () => {
    await seedLots();

    const byExpiryDesc = await request(app)
      .get("/stock?sortBy=expiryMonth&sortDir=desc")
      .set("Cookie", cookie);
    const months = byExpiryDesc.body.lots.map(
      (lot: { expiryMonth: string }) => lot.expiryMonth,
    );

    expect(months).toEqual([
      monthFromNow(6),
      monthFromNow(1),
      monthFromNow(-1),
    ]);

    const byName = await request(app)
      .get("/stock?sortBy=name")
      .set("Cookie", cookie);

    expect(byName.body.lots[0].product.name).toBe("Arroz");
    expect(byName.body.lots[2].product.name).toBe("Fideos");
  });

  it("paginates the lots", async () => {
    await seedLots();

    const page1 = await request(app)
      .get("/stock?page=1&pageSize=2")
      .set("Cookie", cookie);
    const page2 = await request(app)
      .get("/stock?page=2&pageSize=2")
      .set("Cookie", cookie);

    expect(page1.body).toMatchObject({ total: 3, page: 1, pageSize: 2 });
    expect(page1.body.lots).toHaveLength(2);
    expect(page1.body.lots[0].product.id).toBe(fideos.id);
    expect(page2.body.lots).toHaveLength(1);
    expect(page2.body.lots[0].product.id).toBe(arroz.id);
    expect(page2.body.lots[0].expiryMonth).toBe(monthFromNow(6));
  });

  it("rejects invalid query params", async () => {
    const responses = await Promise.all([
      request(app).get("/stock?page=0").set("Cookie", cookie),
      request(app).get("/stock?pageSize=1000").set("Cookie", cookie),
      request(app).get("/stock?status=unknown").set("Cookie", cookie),
      request(app).get("/stock?sortBy=whatever").set("Cookie", cookie),
      request(app).get("/stock?productId=not-an-id").set("Cookie", cookie),
    ]);

    for (const res of responses) {
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe("VALIDATION");
    }
  });

  it("allows volunteers to read the stock", async () => {
    const volunteer = await createSession({
      email: "vol@banco.org",
      password: PASSWORD,
      role: "volunteer",
    });
    await seedLots();

    const res = await request(app)
      .get("/stock")
      .set("Cookie", volunteer.cookie);

    expect(res.status).toBe(200);
    expect(res.body.total).toBe(3);
  });
});
