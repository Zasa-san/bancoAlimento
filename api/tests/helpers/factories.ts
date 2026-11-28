import bcrypt from "bcrypt";
import request from "supertest";

import { app } from "../../src/app.js";
import { Product, type ProductUnit } from "../../src/models/Product.js";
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

export type { CreateProductInput, CreateUserInput };
export { createSession, createUser, createProduct, loginAs };
