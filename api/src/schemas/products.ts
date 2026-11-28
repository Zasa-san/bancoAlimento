import { z } from "zod";

import { PRODUCT_UNITS } from "../models/index.js";

const nameSchema = z.string().trim().min(2).max(100);
const unitSchema = z.enum(PRODUCT_UNITS);

const createProductSchema = z
  .object({
    name: nameSchema,
    unit: unitSchema,
    active: z.boolean().optional(),
  })
  .strict();

const updateProductSchema = z
  .object({
    name: nameSchema.optional(),
    unit: unitSchema.optional(),
    active: z.boolean().optional(),
  })
  .strict()
  .refine(
    (input) => ["name", "unit", "active"].some((field) => field in input),
    { message: "At least one field is required" },
  );

type CreateProductInput = z.infer<typeof createProductSchema>;
type UpdateProductInput = z.infer<typeof updateProductSchema>;

export type { CreateProductInput, UpdateProductInput };

export { createProductSchema, updateProductSchema };
