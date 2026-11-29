import { z } from "zod";

import { STOCK_MOVEMENT_TYPES, STOCK_OUT_REASONS } from "../models/index.js";
import { objectIdSchema } from "./common.js";

const quantitySchema = z.number().int().positive();
const expiryDateSchema = z.iso.date();
const notesSchema = z.string().trim().max(500).optional();

const stockMovementBaseSchema = z.object({
  product: objectIdSchema,
  quantity: quantitySchema,
  expiryDate: expiryDateSchema,
  notes: notesSchema,
});

const createStockInSchema = stockMovementBaseSchema.strict();

const createStockOutSchema = stockMovementBaseSchema
  .extend({ reason: z.enum(STOCK_OUT_REASONS) })
  .strict();

const pageSchema = z.coerce.number().int().min(1).default(1);
const pageSizeSchema = z.coerce.number().int().min(1).max(100).default(20);

const stockMovementsQuerySchema = z
  .object({
    page: pageSchema,
    pageSize: pageSizeSchema,
    search: z.string().trim().max(100).optional(),
    productId: objectIdSchema.optional(),
    type: z.enum(STOCK_MOVEMENT_TYPES).optional(),
    sortDir: z.enum(["asc", "desc"]).default("desc"),
  })
  .strict();

type CreateStockInInput = z.infer<typeof createStockInSchema>;
type CreateStockOutInput = z.infer<typeof createStockOutSchema>;
type StockMovementsQuery = z.infer<typeof stockMovementsQuerySchema>;

export type { CreateStockInInput, CreateStockOutInput, StockMovementsQuery };

export { createStockInSchema, createStockOutSchema, stockMovementsQuerySchema };
