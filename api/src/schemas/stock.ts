import { z } from "zod";

import { objectIdSchema } from "./common.js";

const pageSchema = z.coerce.number().int().min(1).default(1);
const pageSizeSchema = z.coerce.number().int().min(1).max(100).default(20);

const stockListQuerySchema = z
  .object({
    page: pageSchema,
    pageSize: pageSizeSchema,
    search: z.string().trim().max(100).optional(),
    productId: objectIdSchema.optional(),
    sortBy: z.enum(["expiryMonth", "name"]).default("expiryMonth"),
    sortDir: z.enum(["asc", "desc"]).default("asc"),
  })
  .strict();

type StockListQuery = z.infer<typeof stockListQuerySchema>;

export type { StockListQuery };
export { stockListQuerySchema };
