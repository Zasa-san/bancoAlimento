import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";

import { app } from "../../../src/app.js";
import { Product, StockLot } from "../../../src/models/index.js";
import {
  createMovement,
  createProduct,
  createSession,
  monthFromNow,
} from "../../helpers/factories.js";

const PASSWORD = "secret123";

describe("coordinator product CRUD", () => {
  let cookie: string;
  let userId: string;

  beforeEach(async () => {
    const session = await createSession({
      email: "coord@banco.org",
      password: PASSWORD,
    });
    cookie = session.cookie;
    userId = session.user.id;
  });

  it("creates a product", async () => {
    const res = await request(app)
      .post("/products")
      .set("Cookie", cookie)
      .send({
        name: "Lata de tomate",
        unit: "unit",
      });

    expect(res.status).toBe(201);
    expect(res.body.product).toMatchObject({
      name: "Lata de tomate",
      unit: "unit",
      active: true,
    });

    const stored = await Product.findOne({ name: "Lata de tomate" });

    expect(stored).not.toBeNull();
    expect(stored!.unit).toBe("unit");
  });

  it("returns 409 when the name already exists", async () => {
    await createProduct({ name: "Arroz" });

    const res = await request(app)
      .post("/products")
      .set("Cookie", cookie)
      .send({ name: "Arroz", unit: "kg" });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("PRODUCT_NAME_IN_USE");
  });

  it("lists all products sorted by name", async () => {
    await createProduct({ name: "Fideos", unit: "package" });
    await createProduct({ name: "Arroz", unit: "kg" });

    const res = await request(app).get("/products").set("Cookie", cookie);

    expect(res.status).toBe(200);
    expect(
      res.body.products.map((product: { name: string }) => product.name),
    ).toEqual(["Arroz", "Fideos"]);
  });

  it("returns a product by id", async () => {
    const target = await createProduct({ name: "Aceite", unit: "l" });

    const res = await request(app)
      .get(`/products/${target.id}`)
      .set("Cookie", cookie);

    expect(res.status).toBe(200);
    expect(res.body.product).toMatchObject({
      id: target.id,
      name: "Aceite",
      unit: "l",
      active: true,
    });
  });

  it("returns 404 for an unknown or invalid product id", async () => {
    const invalid = await request(app)
      .get("/products/not-an-id")
      .set("Cookie", cookie);
    const missing = await request(app)
      .get("/products/000000000000000000000000")
      .set("Cookie", cookie);

    expect(invalid.status).toBe(404);
    expect(invalid.body.error.code).toBe("PRODUCT_NOT_FOUND");
    expect(missing.status).toBe(404);
    expect(missing.body.error.code).toBe("PRODUCT_NOT_FOUND");
  });

  it("updates any field of a product", async () => {
    const target = await createProduct({ name: "Original", unit: "unit" });

    const res = await request(app)
      .patch(`/products/${target.id}`)
      .set("Cookie", cookie)
      .send({
        name: "Actualizado",
        unit: "kg",
        active: false,
      });

    expect(res.status).toBe(200);
    expect(res.body.product).toMatchObject({
      name: "Actualizado",
      unit: "kg",
      active: false,
    });

    const stored = await Product.findById(target.id);

    expect(stored).toMatchObject({
      name: "Actualizado",
      unit: "kg",
      active: false,
    });
  });

  it("syncs the denormalized name in stock lots when renaming", async () => {
    const target = await createProduct({ name: "Arroz", unit: "kg" });
    await createMovement({
      product: target.id,
      createdBy: userId,
      expiryMonth: monthFromNow(3),
    });

    const res = await request(app)
      .patch(`/products/${target.id}`)
      .set("Cookie", cookie)
      .send({ name: "Arroz integral" });

    expect(res.status).toBe(200);

    const lot = await StockLot.findOne({ product: target._id });

    expect(lot?.productName).toBe("Arroz integral");
  });

  it("returns 409 when updating to a name already in use", async () => {
    const first = await createProduct({ name: "Arroz" });
    const second = await createProduct({ name: "Fideos" });

    const res = await request(app)
      .patch(`/products/${first.id}`)
      .set("Cookie", cookie)
      .send({ name: second.name });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("PRODUCT_NAME_IN_USE");
  });

  it("allows updating a product keeping its own name", async () => {
    const target = await createProduct({ name: "Arroz", unit: "kg" });

    const res = await request(app)
      .patch(`/products/${target.id}`)
      .set("Cookie", cookie)
      .send({ name: "Arroz", active: false });

    expect(res.status).toBe(200);
    expect(res.body.product).toMatchObject({ name: "Arroz", active: false });
  });

  it("returns 400 with an empty update", async () => {
    const target = await createProduct();

    const res = await request(app)
      .patch(`/products/${target.id}`)
      .set("Cookie", cookie)
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION");
  });

  it("deactivates a product without deleting it", async () => {
    const target = await createProduct();

    const res = await request(app)
      .patch(`/products/${target.id}`)
      .set("Cookie", cookie)
      .send({ active: false });

    expect(res.status).toBe(200);
    expect(res.body.product.active).toBe(false);
    expect(await Product.findById(target.id)).not.toBeNull();
  });

  it("permanently deletes a product", async () => {
    const target = await createProduct();

    const res = await request(app)
      .delete(`/products/${target.id}`)
      .set("Cookie", cookie);

    expect(res.status).toBe(204);
    expect(await Product.findById(target.id)).toBeNull();

    const get = await request(app)
      .get(`/products/${target.id}`)
      .set("Cookie", cookie);

    expect(get.status).toBe(404);
    expect(get.body.error.code).toBe("PRODUCT_NOT_FOUND");
  });

  it("returns 409 when deleting a product with stock movements", async () => {
    const target = await createProduct();
    await createMovement({ product: target.id, createdBy: userId });

    const res = await request(app)
      .delete(`/products/${target.id}`)
      .set("Cookie", cookie);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("PRODUCT_IN_USE");
    expect(await Product.findById(target.id)).not.toBeNull();
  });

  it("returns 404 when deleting an unknown product", async () => {
    const res = await request(app)
      .delete("/products/000000000000000000000000")
      .set("Cookie", cookie);

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe("PRODUCT_NOT_FOUND");
  });
});
