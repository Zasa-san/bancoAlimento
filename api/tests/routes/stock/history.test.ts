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

describe("stock movements history", () => {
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

  it("lists movements with product and author populated", async () => {
    await createMovement({
      product: arroz.id,
      createdBy: userId,
      quantity: 50,
      expiryMonth: monthFromNow(3),
      notes: "Primera donación",
    });

    const res = await request(app).get("/movements").set("Cookie", cookie);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ total: 1, page: 1, pageSize: 20 });
    expect(res.body.movements[0]).toMatchObject({
      type: "in",
      quantity: 50,
      reason: "donation",
      notes: "Primera donación",
      product: { id: arroz.id, name: "Arroz", unit: "kg" },
      createdBy: "coord@banco.org",
    });
  });

  it("filters by product and type", async () => {
    await createMovement({
      product: arroz.id,
      createdBy: userId,
      expiryMonth: monthFromNow(3),
    });
    await createMovement({
      product: arroz.id,
      createdBy: userId,
      type: "out",
      quantity: 5,
      expiryMonth: monthFromNow(3),
    });
    await createMovement({
      product: fideos.id,
      createdBy: userId,
      expiryMonth: monthFromNow(4),
    });

    const byProduct = await request(app)
      .get(`/movements?productId=${arroz.id}`)
      .set("Cookie", cookie);
    const byType = await request(app)
      .get("/movements?type=out")
      .set("Cookie", cookie);
    const combined = await request(app)
      .get(`/movements?productId=${arroz.id}&type=out`)
      .set("Cookie", cookie);

    expect(byProduct.body.total).toBe(2);
    expect(byType.body.total).toBe(1);
    expect(byType.body.movements[0].type).toBe("out");
    expect(combined.body.total).toBe(1);
  });

  it("searches movements by product name", async () => {
    await createMovement({
      product: arroz.id,
      createdBy: userId,
      expiryMonth: monthFromNow(3),
    });
    await createMovement({
      product: fideos.id,
      createdBy: userId,
      expiryMonth: monthFromNow(4),
    });

    const res = await request(app)
      .get("/movements?search=FID")
      .set("Cookie", cookie);

    expect(res.status).toBe(200);
    expect(res.body.total).toBe(1);
    expect(res.body.movements[0].product.name).toBe("Fideos");
  });

  it("paginates and sorts by newest first", async () => {
    for (let i = 0; i < 3; i += 1) {
      await createMovement({
        product: arroz.id,
        createdBy: userId,
        quantity: i + 1,
        expiryMonth: monthFromNow(3),
      });
    }

    const page1 = await request(app)
      .get("/movements?page=1&pageSize=2")
      .set("Cookie", cookie);
    const page2 = await request(app)
      .get("/movements?page=2&pageSize=2")
      .set("Cookie", cookie);

    expect(page1.body.total).toBe(3);
    expect(page1.body.movements).toHaveLength(2);
    expect(page1.body.movements[0].quantity).toBe(3);
    expect(page2.body.movements).toHaveLength(1);
    expect(page2.body.movements[0].quantity).toBe(1);

    const ascending = await request(app)
      .get("/movements?sortDir=asc")
      .set("Cookie", cookie);

    expect(
      ascending.body.movements.map(
        (movement: { quantity: number }) => movement.quantity,
      ),
    ).toEqual([1, 2, 3]);
  });

  it("keeps the actor email after the user is deleted", async () => {
    const volunteer = await createSession({
      name: "Voluntario Borrado",
      email: "borrado@banco.org",
      password: PASSWORD,
      role: "volunteer",
    });

    await request(app)
      .post("/movements/in")
      .set("Cookie", volunteer.cookie)
      .send({
        product: arroz.id,
        quantity: 5,
        expiryDate: `${monthFromNow(2)}-10`,
      });

    const deletion = await request(app)
      .delete(`/users/${volunteer.user.id}`)
      .set("Cookie", cookie);

    expect(deletion.status).toBe(204);

    const res = await request(app).get("/movements").set("Cookie", cookie);

    expect(res.status).toBe(200);

    const movement = res.body.movements.find(
      (item: { createdBy: string }) => item.createdBy === "borrado@banco.org",
    );

    expect(movement).toBeDefined();
    expect(movement.createdBy).toBe("borrado@banco.org");
  });

  it("allows volunteers to read the history", async () => {
    const volunteer = await createSession({
      email: "vol@banco.org",
      password: PASSWORD,
      role: "volunteer",
    });
    await createMovement({
      product: arroz.id,
      createdBy: userId,
      expiryMonth: monthFromNow(3),
    });

    const res = await request(app)
      .get("/movements")
      .set("Cookie", volunteer.cookie);

    expect(res.status).toBe(200);
    expect(res.body.total).toBe(1);
  });
});
