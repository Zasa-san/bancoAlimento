import bcrypt from "bcrypt";
import request from "supertest";

import { app } from "../../src/app.js";
import { Product, type ProductUnit } from "../../src/models/Product.js";
import { StockLot } from "../../src/models/StockLot.js";
import {
  StockMovement,
  type StockMovementReason,
  type StockMovementType,
} from "../../src/models/StockMovement.js";
import { User, type UserRole } from "../../src/models/User.js";

interface CreateUserInput {
  email: string;
  password: string;
  name?: string;
  role?: UserRole;
  phone?: string | null;
  active?: boolean;
}

const createUser = async ({
  email,
  password,
  name = "Test user",
  role = "coordinator",
  phone = null,
  active = true,
}: CreateUserInput) => {
  const passwordHash = await bcrypt.hash(password, 10);

  return User.create({ name, email, passwordHash, role, phone, active });
};

const loginAs = async (email: string, password: string): Promise<string> => {
  const res = await request(app).post("/auth/login").send({ email, password });

  const cookie = res.headers["set-cookie"]?.[0] ?? "";
  return cookie.split(";")[0];
};

const createSession = async (input: CreateUserInput) => {
  const user = await createUser(input);
  const cookie = await loginAs(input.email, input.password);

  return { user, cookie };
};

interface CreateProductInput {
  name?: string;
  unit?: ProductUnit;
  active?: boolean;
}

const createProduct = async ({
  name = "Test product",
  unit = "unit",
  active = true,
}: CreateProductInput = {}) => Product.create({ name, unit, active });

const monthFromNow = (offset: number): string => {
  const now = new Date();
  const date = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + offset, 1),
  );

  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(
    2,
    "0",
  )}`;
};

interface CreateMovementInput {
  product: string;
  createdBy: string;
  type?: StockMovementType;
  quantity?: number;
  expiryMonth?: string;
  reason?: StockMovementReason;
  notes?: string | null;
}

const createMovement = async ({
  product,
  createdBy,
  type = "in",
  quantity = 10,
  expiryMonth = monthFromNow(6),
  reason,
  notes = null,
}: CreateMovementInput) => {
  const productDoc = await Product.findById(product);
  const actor = await User.findById(createdBy);

  if (!productDoc || !actor) {
    throw new Error("Product or user not found for movement factory");
  }

  const movement = await StockMovement.create({
    type,
    product,
    quantity,
    expiryDate: new Date(`${expiryMonth}-15T00:00:00.000Z`),
    expiryMonth,
    reason: reason ?? (type === "in" ? "donation" : "loss"),
    notes,
    createdByEmail: actor.email,
  });

  if (type === "in") {
    await StockLot.findOneAndUpdate(
      { product, expiryMonth },
      {
        $inc: { quantity },
        $set: { productName: productDoc.name },
      },
      { upsert: true },
    );
  } else {
    const lot = await StockLot.findOneAndUpdate(
      { product, expiryMonth, quantity: { $gte: quantity } },
      { $inc: { quantity: -quantity } },
      { returnDocument: "after" },
    );

    if (!lot) {
      throw new Error("Lot not found for outbound movement factory");
    }

    if (lot.quantity === 0) {
      await StockLot.deleteOne({ _id: lot._id });
    }
  }

  return movement;
};

export type { CreateMovementInput, CreateProductInput, CreateUserInput };
export {
  createSession,
  createUser,
  createMovement,
  createProduct,
  loginAs,
  monthFromNow,
};
